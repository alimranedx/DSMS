import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import type {
  AttendanceStatus,
  CashbookType,
  Gender,
  GuardianRelation,
  PaymentMethod,
} from '@prisma/client';
import { PERMISSIONS, type StudentPortalModule } from '@ais/shared';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { ScopeService } from '../rbac/scope.service';
import {
  CACHE_TTL_7_DAYS_MS,
  MemoryCacheService,
} from '../../common/cache/memory-cache.service';
import type { RequestUser } from '../../common/decorators/current-user.decorator';

/** Standard Bangladesh GPA 5.0 Grading Helper */
export function calculateBdGrade(obtained: number, fullMarks = 100): { grade: string; gpa: number } {
  const pct = fullMarks > 0 ? (obtained / fullMarks) * 100 : 0;
  if (pct >= 80) return { grade: 'A+', gpa: 5.0 };
  if (pct >= 70) return { grade: 'A', gpa: 4.0 };
  if (pct >= 60) return { grade: 'A-', gpa: 3.5 };
  if (pct >= 50) return { grade: 'B', gpa: 3.0 };
  if (pct >= 40) return { grade: 'C', gpa: 2.0 };
  if (pct >= 33) return { grade: 'D', gpa: 1.0 };
  return { grade: 'F', gpa: 0.0 };
}

@Injectable()
export class SchoolErpService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly scope: ScopeService,
    private readonly cache: MemoryCacheService,
  ) {}

  private async getCampusAndYear() {
    return this.cache.getOrSet('erp:campus-year', CACHE_TTL_7_DAYS_MS, async () => {
      const campus = await this.prisma.campus.findFirst({ where: { isDefault: true } });
      if (!campus) throw new NotFoundException('Default campus missing. Run DB seed.');
      const year =
        (await this.prisma.academicYear.findFirst({
          where: { campusId: campus.id, isCurrent: true },
        })) ??
        (await this.prisma.academicYear.findFirst({
          where: { campusId: campus.id },
          orderBy: { year: 'desc' },
        }));
      if (!year) throw new NotFoundException('Academic year missing. Run DB seed.');
      return { campus, year };
    });
  }

  // ============================================================
  // DASHBOARD LIVE SUMMARY (Real MySQL counts!)
  // ============================================================
  async getDashboardSummary() {
    const { campus, year } = await this.getCampusAndYear();
    const today = new Date();
    const todayDate = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()),
    );

    const [
      totalStudents,
      totalStaff,
      totalSections,
      pendingLinkRequests,
      presentToday,
      absentToday,
      invoiceAgg,
      incomeEntries,
      expenseEntries,
      publishedNotices,
      publishedExams,
    ] = await Promise.all([
      this.prisma.student.count({ where: { campusId: campus.id, deletedAt: null, isActive: true } }),
      this.prisma.user.count({
        where: { campusId: campus.id, accountType: 'STAFF', deletedAt: null },
      }),
      this.prisma.section.count({ where: { campusId: campus.id, isActive: true } }),
      this.prisma.parentLinkRequest.count({ where: { status: 'PENDING' } }),
      this.prisma.studentAttendance.count({ where: { date: todayDate, status: 'PRESENT' } }),
      this.prisma.studentAttendance.count({ where: { date: todayDate, status: 'ABSENT' } }),
      this.prisma.feeInvoice.aggregate({
        where: { campusId: campus.id, status: { not: 'VOID' } },
        _sum: { amountDue: true, discount: true, amountPaid: true },
      }),
      this.prisma.cashbookEntry.aggregate({
        where: { campusId: campus.id, type: 'INCOME' },
        _sum: { amount: true },
      }),
      this.prisma.cashbookEntry.aggregate({
        where: { campusId: campus.id, type: 'EXPENSE' },
        _sum: { amount: true },
      }),
      this.prisma.notice.count({ where: { campusId: campus.id, isPublished: true } }),
      this.prisma.exam.count({ where: { campusId: campus.id, isPublished: true } }),
    ]);

    const totalBilled =
      Number(invoiceAgg._sum.amountDue ?? 0) - Number(invoiceAgg._sum.discount ?? 0);
    const totalCollected = Number(invoiceAgg._sum.amountPaid ?? 0);
    const totalIncome = Number(incomeEntries._sum.amount ?? 0);
    const totalExpense = Number(expenseEntries._sum.amount ?? 0);

    return {
      academicYear: year.name,
      totalStudents,
      totalStaff,
      totalSections,
      pendingLinkRequests,
      attendanceToday: { present: presentToday, absent: absentToday },
      fees: {
        totalBilled,
        totalCollected,
        totalDue: Math.max(0, totalBilled - totalCollected),
      },
      accounts: {
        totalIncome,
        totalExpense,
        netBalance: totalIncome - totalExpense,
      },
      publishedNotices,
      publishedExams,
    };
  }

  async getDashboardAnalytics() {
    const { campus, year } = await this.getCampusAndYear();
    const today = new Date();
    const todayDate = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()),
    );
    const currentYear = today.getUTCFullYear();

    const [
      cashbookEntries,
      invoices,
      classes,
      sections,
      enrollments,
      examMarks,
      attendanceTodayRows,
      attendanceAllRows,
      staffRoles,
      inquiries,
    ] = await Promise.all([
      this.prisma.cashbookEntry.findMany({
        where: { campusId: campus.id },
        select: { type: true, amount: true, entryDate: true },
      }),
      this.prisma.feeInvoice.findMany({
        where: { campusId: campus.id, status: { not: 'VOID' } },
        select: { status: true, amountDue: true, discount: true, amountPaid: true },
      }),
      this.prisma.classLevel.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: 'asc' },
        select: { id: true, code: true, nameEn: true, nameBn: true },
      }),
      this.prisma.section.findMany({
        where: { campusId: campus.id, isActive: true },
        include: {
          classLevel: { select: { nameEn: true, nameBn: true, sortOrder: true } },
          version: { select: { code: true } },
          _count: {
            select: {
              enrollments: { where: { status: 'ACTIVE', student: { deletedAt: null, isActive: true } } },
            },
          },
        },
        orderBy: [{ classLevel: { sortOrder: 'asc' } }, { name: 'asc' }],
      }),
      this.prisma.studentEnrollment.findMany({
        where: {
          status: 'ACTIVE',
          student: { campusId: campus.id, deletedAt: null, isActive: true },
        },
        select: {
          classLevelId: true,
          version: { select: { code: true } },
        },
      }),
      this.prisma.examMark.findMany({
        where: { exam: { campusId: campus.id, isPublished: true } },
        select: { studentId: true, grade: true, gpa: true },
      }),
      this.prisma.studentAttendance.groupBy({
        by: ['status'],
        where: { date: todayDate },
        _count: { _all: true },
      }),
      this.prisma.studentAttendance.groupBy({
        by: ['status'],
        _count: { _all: true },
      }),
      this.prisma.userRole.findMany({
        where: { user: { campusId: campus.id, accountType: 'STAFF', deletedAt: null, isActive: true } },
        select: { role: { select: { code: true, nameEn: true, nameBn: true } } },
      }),
      this.prisma.admissionInquiry.groupBy({
        by: ['status'],
        where: { campusId: campus.id },
        _count: { _all: true },
      }),
    ]);

    // 1. Monthly & Yearly Income vs Expense
    const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const MONTH_LABELS_BN = ['জানু', 'ফেব্রু', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে'];
    const yearlyMap = new Map<number, { year: string; income: number; expense: number }>();

    for (const e of cashbookEntries) {
      const amt = Number(e.amount);
      const yr = e.entryDate.getUTCFullYear();
      const bucket = yearlyMap.get(yr) ?? { year: String(yr), income: 0, expense: 0 };
      if (e.type === 'INCOME') bucket.income += amt;
      else bucket.expense += amt;
      yearlyMap.set(yr, bucket);
    }

    // Use current year when it has records; otherwise show the latest year with real entries
    const yearsWithData = Array.from(yearlyMap.keys()).sort((a, b) => a - b);
    const activeFinanceYear = yearlyMap.has(currentYear)
      ? currentYear
      : (yearsWithData[yearsWithData.length - 1] ?? currentYear);

    const monthly = MONTH_LABELS.map((label, idx) => ({
      month: idx + 1,
      labelEn: label,
      labelBn: MONTH_LABELS_BN[idx],
      income: 0,
      expense: 0,
    }));

    for (const e of cashbookEntries) {
      const amt = Number(e.amount);
      const yr = e.entryDate.getUTCFullYear();
      const mo = e.entryDate.getUTCMonth();
      if (yr === activeFinanceYear) {
        if (e.type === 'INCOME') monthly[mo].income += amt;
        else monthly[mo].expense += amt;
      }
    }

    const yearlyFinance = yearsWithData.map((yr) => {
      const v = yearlyMap.get(yr)!;
      return { labelEn: v.year, labelBn: v.year, income: v.income, expense: v.expense };
    });

    // 2. Fee Collection Progress
    let totalDueRaw = 0;
    let totalDiscount = 0;
    let totalCollected = 0;
    const invoiceCounts: Record<string, number> = { PAID: 0, PARTIAL: 0, UNPAID: 0 };
    for (const inv of invoices) {
      totalDueRaw += Number(inv.amountDue);
      totalDiscount += Number(inv.discount);
      totalCollected += Number(inv.amountPaid);
      invoiceCounts[inv.status] = (invoiceCounts[inv.status] ?? 0) + 1;
    }
    const totalBilled = Math.max(0, totalDueRaw - totalDiscount);
    const totalDue = Math.max(0, totalBilled - totalCollected);
    const collectionRate = totalBilled > 0 ? Math.min(100, Math.round((totalCollected / totalBilled) * 100)) : 0;

    // 3. Students by Class & Version
    const classMap = new Map<string, { code: string; nameEn: string; nameBn: string; bangla: number; english: number; total: number }>();
    for (const c of classes) {
      classMap.set(c.id, { code: c.code, nameEn: c.nameEn, nameBn: c.nameBn, bangla: 0, english: 0, total: 0 });
    }
    for (const enr of enrollments) {
      const bucket = classMap.get(enr.classLevelId);
      if (!bucket) continue;
      if (enr.version.code === 'BANGLA') bucket.bangla++;
      else bucket.english++;
      bucket.total++;
    }
    const studentsByClass = Array.from(classMap.values());

    // 4. Section Capacity Fill %
    const sectionCapacity = sections.map((s) => ({
      id: s.id,
      name: s.name,
      classNameEn: s.classLevel.nameEn,
      classNameBn: s.classLevel.nameBn,
      versionCode: s.version.code,
      enrolled: s._count.enrollments,
      capacity: s.capacity,
      fillPct: s.capacity > 0 ? Math.min(100, Math.round((s._count.enrollments / s.capacity) * 100)) : 0,
    }));

    // 5. Exam Result Success & Grade Distribution
    const GRADE_ORDER = ['A+', 'A', 'A-', 'B', 'C', 'D', 'F'];
    const gradeCounts: Record<string, number> = Object.fromEntries(GRADE_ORDER.map((g) => [g, 0]));
    const studentFailed = new Map<string, boolean>();
    let gpaSum = 0;
    for (const m of examMarks) {
      gradeCounts[m.grade] = (gradeCounts[m.grade] ?? 0) + 1;
      gpaSum += Number(m.gpa);
      const prevFail = studentFailed.get(m.studentId) ?? false;
      studentFailed.set(m.studentId, prevFail || m.grade === 'F');
    }
    const evaluatedStudents = studentFailed.size;
    const failedStudents = Array.from(studentFailed.values()).filter(Boolean).length;
    const passedStudents = Math.max(0, evaluatedStudents - failedStudents);
    const passRate = evaluatedStudents > 0 ? Math.round((passedStudents / evaluatedStudents) * 100) : 0;
    const avgGpa = examMarks.length > 0 ? Number((gpaSum / examMarks.length).toFixed(2)) : 0;

    // 6. Attendance breakdown (today + historical fallback)
    const mapAtt = (rows: Array<{ status: string; _count: { _all: number } }>) => {
      const m: Record<string, number> = { PRESENT: 0, ABSENT: 0, LATE: 0, LEAVE: 0 };
      let total = 0;
      for (const r of rows) {
        m[r.status] = r._count._all;
        total += r._count._all;
      }
      const rate = total > 0 ? Math.round(((m.PRESENT + m.LATE) / total) * 100) : 0;
      return {
        present: m.PRESENT,
        absent: m.ABSENT,
        late: m.LATE,
        leave: m.LEAVE,
        total,
        rate,
      };
    };

    // 7. Staff Composition by Role
    const roleCountMap = new Map<string, { code: string; nameEn: string; nameBn: string; count: number }>();
    for (const sr of staffRoles) {
      const existing = roleCountMap.get(sr.role.code) ?? {
        code: sr.role.code,
        nameEn: sr.role.nameEn,
        nameBn: sr.role.nameBn,
        count: 0,
      };
      existing.count++;
      roleCountMap.set(sr.role.code, existing);
    }
    const staffByRole = Array.from(roleCountMap.values()).sort((a, b) => b.count - a.count);

    // 8. Admissions CRM Pipeline
    const admissionsPipeline: Record<string, number> = {
      NEW: 0,
      CONTACTED: 0,
      INTERVIEW: 0,
      APPROVED: 0,
      ENROLLED: 0,
      REJECTED: 0,
    };
    for (const inq of inquiries) {
      admissionsPipeline[inq.status] = inq._count._all;
    }

    return {
      academicYear: year.name,
      currentYear: activeFinanceYear,
      monthlyFinance: monthly,
      yearlyFinance,
      feeProgress: { totalBilled, totalCollected, totalDue, totalDiscount, collectionRate, invoiceCounts },
      studentsByClass,
      sectionCapacity,
      examSuccess: {
        totalEntries: examMarks.length,
        evaluatedStudents,
        passedStudents,
        failedStudents,
        passRate,
        avgGpa,
        gradeDistribution: GRADE_ORDER.map((grade) => ({ grade, count: gradeCounts[grade] ?? 0 })),
      },
      attendanceToday: mapAtt(attendanceTodayRows),
      attendanceOverall: mapAtt(attendanceAllRows),
      staffByRole,
      admissionsPipeline,
    };
  }

  async getNotifications(user: RequestUser) {
    const { campus } = await this.getCampusAndYear();
    const isSuper = user.activeRoleCode === 'SUPER_ADMIN';
    const has = (code: string) => isSuper || user.effectivePermissions.includes(code);

    const items: Array<{
      id: string;
      type: 'PARENT_REQUEST' | 'INQUIRY' | 'LEAVE' | 'FEE_DUE' | 'NOTICE';
      titleEn: string;
      titleBn: string;
      subtitleEn: string;
      subtitleBn: string;
      href: string;
      count?: number;
      createdAt?: string;
    }> = [];

    let badgeCount = 0;

    if (has(PERMISSIONS.PARENTS_LINK_REQUEST_VIEW)) {
      const pendingLinks = await this.prisma.parentLinkRequest.count({ where: { status: 'PENDING' } });
      if (pendingLinks > 0) {
        badgeCount += pendingLinks;
        items.push({
          id: 'pending-links',
          type: 'PARENT_REQUEST',
          titleEn: `${pendingLinks} Pending Parent Verification`,
          titleBn: `${pendingLinks}টি অভিভাবক ভেরিফিকেশন অপেক্ষমাণ`,
          subtitleEn: 'Review and approve parent-child links',
          subtitleBn: 'অভিভাবক-শিক্ষার্থী লিংক যাচাই ও অনুমোদন করুন',
          href: '/portal/admin/parent-requests',
          count: pendingLinks,
        });
      }
    }

    if (has(PERMISSIONS.CMS_INQUIRY_MANAGE)) {
      const newInquiries = await this.prisma.admissionInquiry.count({
        where: { campusId: campus.id, status: 'NEW' },
      });
      if (newInquiries > 0) {
        badgeCount += newInquiries;
        items.push({
          id: 'new-inquiries',
          type: 'INQUIRY',
          titleEn: `${newInquiries} New Admission Inquiry`,
          titleBn: `${newInquiries}টি নতুন ভর্তি আবেদন`,
          subtitleEn: 'Follow up with prospective guardians',
          subtitleBn: 'আগ্রহী অভিভাবকদের সাথে যোগাযোগ করুন',
          href: '/portal/admin/inquiries',
          count: newInquiries,
        });
      }
    }

    if (has(PERMISSIONS.HR_LEAVE_APPROVE)) {
      const pendingLeaves = await this.prisma.staffLeaveRequest.count({ where: { status: 'PENDING' } });
      if (pendingLeaves > 0) {
        badgeCount += pendingLeaves;
        items.push({
          id: 'pending-leaves',
          type: 'LEAVE',
          titleEn: `${pendingLeaves} Pending Staff Leave Request`,
          titleBn: `${pendingLeaves}টি স্টাফ ছুটির আবেদন অপেক্ষমাণ`,
          subtitleEn: 'Approve or decline leave applications',
          subtitleBn: 'ছুটির আবেদন পর্যালোচনা করুন',
          href: '/portal/hr/payroll',
          count: pendingLeaves,
        });
      }
    }

    if (has(PERMISSIONS.FEES_INVOICE_VIEW) && user.activeRoleCode !== 'PARENT') {
      const unpaidInvoices = await this.prisma.feeInvoice.count({
        where: { campusId: campus.id, status: { in: ['UNPAID', 'PARTIAL'] } },
      });
      if (unpaidInvoices > 0) {
        items.push({
          id: 'unpaid-invoices',
          type: 'FEE_DUE',
          titleEn: `${unpaidInvoices} Unpaid / Partial Invoices`,
          titleBn: `${unpaidInvoices}টি বকেয়া / আংশিক পরিশোধিত বিল`,
          subtitleEn: 'View fee collection status & receipts',
          subtitleBn: 'ফি আদায় ও মানি রসিদ দেখুন',
          href: '/portal/fees',
          count: unpaidInvoices,
        });
      }
    }

    const isStaff = isSuper || !['PARENT', 'STUDENT'].includes(user.activeRoleCode);
    const notices = await this.prisma.notice.findMany({
      where: {
        campusId: campus.id,
        isPublished: true,
        ...(isStaff ? {} : { audience: { in: ['PUBLIC', 'ALL_PORTAL'] } }),
      },
      orderBy: [{ isPinned: 'desc' }, { publishedAt: 'desc' }, { createdAt: 'desc' }],
      take: 4,
      select: { id: true, titleEn: true, titleBn: true, publishedAt: true, createdAt: true },
    });

    for (const n of notices) {
      items.push({
        id: `notice-${n.id}`,
        type: 'NOTICE',
        titleEn: n.titleEn,
        titleBn: n.titleBn,
        subtitleEn: 'School Announcement',
        subtitleBn: 'স্কুল নোটিশ ও ঘোষণা',
        href: has(PERMISSIONS.COMMS_NOTICE_MANAGE) ? '/portal/notices' : '/portal',
        createdAt: (n.publishedAt ?? n.createdAt).toISOString(),
      });
    }

    return {
      badgeCount,
      totalItems: items.length,
      items,
    };
  }

  // ============================================================
  // LIVE PARENT & STUDENT PORTAL OVERVIEWS (Scope & Module Gated!)
  // ============================================================
  async getParentOverview(user: RequestUser) {
    if (user.activeRoleCode !== 'PARENT' && user.activeRoleCode !== 'SUPER_ADMIN') {
      throw new ForbiddenException('Parent workspace access only');
    }
    const guardian = await this.prisma.guardian.findUnique({
      where: { userId: user.userId },
      include: {
        students: {
          include: {
            student: {
              include: {
                portalControl: true,
                authorizedPickups: { where: { isActive: true } },
                enrollments: {
                  take: 1,
                  orderBy: { enrolledAt: 'desc' },
                  include: { version: true, shift: true, classLevel: true, section: true },
                },
              },
            },
          },
        },
      },
    });
    if (!guardian) return { children: [], notices: [], exams: [], holidays: [], campus: null };

    const { campus, year } = await this.getCampusAndYear();

    const children = await Promise.all(
      guardian.students.map(async (sg) => {
        const st = sg.student;
        const enr = st.enrollments[0];
        const [attendance, invoices, reports, homework, routine, classTeacherAssign, rubrics] =
          await Promise.all([
            this.getStudentAttendanceSummaryInternal(st.id),
            sg.canPayFees ? this.listInvoicesForStudentInternal(st.id) : Promise.resolve([]),
            sg.canViewResults ? this.getStudentPublishedReportsInternal(st.id) : Promise.resolve([]),
            enr
              ? this.prisma.homework.findMany({
                  where: { sectionId: enr.sectionId },
                  include: {
                    subject: { select: { nameEn: true, nameBn: true, code: true } },
                    author: { select: { fullName: true } },
                  },
                  orderBy: { createdAt: 'desc' },
                  take: 12,
                })
              : Promise.resolve([]),
            enr
              ? this.prisma.classRoutineSlot.findMany({
                  where: { sectionId: enr.sectionId },
                  include: {
                    subject: { select: { nameEn: true, nameBn: true, code: true } },
                    teacher: { select: { fullName: true } },
                  },
                  orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
                })
              : Promise.resolve([]),
            enr
              ? this.prisma.teacherAssignment.findFirst({
                  where: {
                    academicYearId: year.id,
                    sectionId: enr.sectionId,
                    isClassTeacher: true,
                  },
                  include: {
                    teacher: {
                      select: {
                        fullName: true,
                        phone: true,
                        email: true,
                        photoUrl: true,
                        staffProfile: { select: { designation: true } },
                      },
                    },
                  },
                })
              : Promise.resolve(null),
            sg.canViewResults
              ? this.prisma.kgRubricEntry.findMany({
                  where: { studentId: st.id, exam: { isPublished: true } },
                  include: {
                    exam: { select: { id: true, nameEn: true, nameBn: true } },
                  },
                  orderBy: { updatedAt: 'desc' },
                })
              : Promise.resolve([]),
          ]);

        const feeSummary = invoices.reduce(
          (acc, inv) => {
            if (inv.status !== 'VOID') {
              acc.totalBilled += inv.amountDue;
              acc.totalDiscount += inv.discount;
              acc.totalPaid += inv.amountPaid;
              acc.totalDue += inv.balance;
            }
            return acc;
          },
          { totalBilled: 0, totalDiscount: 0, totalPaid: 0, totalDue: 0 },
        );

        const attTotal =
          attendance.counts.PRESENT +
          attendance.counts.ABSENT +
          attendance.counts.LATE +
          attendance.counts.LEAVE;
        const attendanceRate =
          attTotal > 0
            ? Math.round(((attendance.counts.PRESENT + attendance.counts.LATE) / attTotal) * 100)
            : 100;

        return {
          studentId: st.id,
          studentCode: st.studentCode,
          nameEn: st.nameEn,
          nameBn: st.nameBn,
          photoUrl: st.photoUrl,
          bloodGroup: st.bloodGroup,
          relation: sg.relation,
          canManageStudentLogin: sg.canManageStudentLogin,
          canPayFees: sg.canPayFees,
          canViewResults: sg.canViewResults,
          version: enr?.version ?? null,
          shift: enr?.shift ?? null,
          classLevel: enr?.classLevel ?? null,
          section: enr?.section ?? null,
          rollNumber: enr?.rollNumber ?? null,
          classTeacher: classTeacherAssign?.teacher
            ? {
                fullName: classTeacherAssign.teacher.fullName,
                phone: classTeacherAssign.teacher.phone,
                email: classTeacherAssign.teacher.email,
                photoUrl: classTeacherAssign.teacher.photoUrl,
                designation: classTeacherAssign.teacher.staffProfile?.designation ?? null,
              }
            : null,
          portalControl: st.portalControl
            ? {
                isLoginEnabled: st.portalControl.isLoginEnabled,
                allowedModules: st.portalControl.allowedModulesJson as StudentPortalModule[],
                lastLoginAt: st.portalControl.lastLoginAt,
              }
            : null,
          authorizedPickups: st.authorizedPickups,
          attendance: { ...attendance, totalDays: attTotal, rate: attendanceRate },
          invoices,
          feeSummary,
          reports,
          rubrics,
          homework,
          routine,
        };
      }),
    );

    const [notices, exams, holidays] = await Promise.all([
      this.prisma.notice.findMany({
        where: { isPublished: true, audience: { in: ['PUBLIC', 'ALL_PORTAL'] } },
        orderBy: [{ isPinned: 'desc' }, { publishedAt: 'desc' }],
        take: 10,
      }),
      this.prisma.exam.findMany({
        where: { campusId: campus.id, academicYearId: year.id },
        orderBy: [{ startDate: 'asc' }, { createdAt: 'desc' }],
        select: {
          id: true,
          nameEn: true,
          nameBn: true,
          termCode: true,
          startDate: true,
          endDate: true,
          isPublished: true,
        },
      }),
      this.prisma.academicHoliday.findMany({
        where: { campusId: campus.id },
        orderBy: { startDate: 'asc' },
        take: 20,
      }),
    ]);

    return {
      children,
      notices,
      exams,
      holidays,
      campus: {
        nameEn: campus.nameEn,
        nameBn: campus.nameBn,
        phone: campus.phone,
        email: campus.email,
        addressEn: campus.addressEn,
        addressBn: campus.addressBn,
        weekendDays: campus.weekendDays,
      },
    };
  }

  async getStudentOverview(user: RequestUser) {
    const student = await this.prisma.student.findUnique({
      where: { userId: user.userId },
      include: {
        portalControl: true,
        enrollments: {
          take: 1,
          orderBy: { enrolledAt: 'desc' },
          include: { version: true, classLevel: true, section: true },
        },
      },
    });
    if (!student || !student.portalControl) {
      throw new NotFoundException('Student portal profile not found');
    }

    const allowedModules = (student.portalControl.allowedModulesJson as StudentPortalModule[]) ?? [];
    const allow = (m: StudentPortalModule) => allowedModules.includes(m);
    const enr = student.enrollments[0];

    const [homework, attendance, reports, notices, routine] = await Promise.all([
      allow('HOMEWORK') && enr
        ? this.prisma.homework.findMany({
            where: { sectionId: enr.sectionId },
            include: { subject: { select: { nameEn: true, nameBn: true, code: true } } },
            orderBy: { createdAt: 'desc' },
            take: 8,
          })
        : Promise.resolve([]),
      allow('ATTENDANCE_BADGES')
        ? this.getStudentAttendanceSummaryInternal(student.id)
        : Promise.resolve(null),
      allow('RESULTS')
        ? this.getStudentPublishedReportsInternal(student.id)
        : Promise.resolve([]),
      allow('NOTICES')
        ? this.prisma.notice.findMany({
            where: { isPublished: true, audience: { in: ['PUBLIC', 'ALL_PORTAL'] } },
            orderBy: [{ isPinned: 'desc' }, { publishedAt: 'desc' }],
            take: 5,
            select: { id: true, titleEn: true, titleBn: true, bodyEn: true, bodyBn: true, publishedAt: true },
          })
        : Promise.resolve([]),
      enr
        ? this.prisma.classRoutineSlot.findMany({
            where: { sectionId: enr.sectionId },
            include: {
              subject: { select: { nameEn: true, nameBn: true, code: true } },
              teacher: { select: { fullName: true } },
            },
            orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
          })
        : Promise.resolve([]),
    ]);

    return {
      student: {
        studentCode: student.studentCode,
        nameEn: student.nameEn,
        nameBn: student.nameBn,
        photoUrl: student.photoUrl,
        classLevel: enr?.classLevel ?? null,
        section: enr?.section ?? null,
        version: enr?.version ?? null,
        rollNumber: enr?.rollNumber ?? null,
      },
      allowedModules,
      homework,
      attendance,
      reports,
      notices,
      routine,
    };
  }

  async getTeacherOverview(user: RequestUser) {
    const { campus, year } = await this.getCampusAndYear();
    const todayStr = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
    const todayDate = new Date(`${todayStr}T00:00:00.000Z`);

    const [profile, assignments, routine, exams, notices] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: user.userId },
        select: {
          fullName: true,
          email: true,
          phone: true,
          photoUrl: true,
          staffProfile: { select: { employeeCode: true, designation: true, department: true } },
        },
      }),
      this.prisma.teacherAssignment.findMany({
        where: { teacherUserId: user.userId, academicYearId: year.id },
        include: {
          section: {
            include: {
              classLevel: true,
              version: true,
              shift: true,
              _count: { select: { enrollments: { where: { status: 'ACTIVE', student: { deletedAt: null } } } } },
            },
          },
          subject: { select: { nameEn: true, nameBn: true, code: true } },
        },
      }),
      this.prisma.classRoutineSlot.findMany({
        where: { teacherUserId: user.userId },
        include: {
          section: { include: { classLevel: true, version: true } },
          subject: { select: { nameEn: true, nameBn: true, code: true } },
        },
        orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
      }),
      this.prisma.exam.findMany({
        where: { campusId: campus.id, academicYearId: year.id },
        orderBy: [{ startDate: 'asc' }, { createdAt: 'desc' }],
        take: 4,
        select: { id: true, nameEn: true, nameBn: true, termCode: true, startDate: true, endDate: true, isPublished: true },
      }),
      this.prisma.notice.findMany({
        where: { isPublished: true, audience: { in: ['PUBLIC', 'ALL_PORTAL', 'STAFF'] } },
        orderBy: [{ isPinned: 'desc' }, { publishedAt: 'desc' }],
        take: 6,
        select: { id: true, titleEn: true, titleBn: true, bodyEn: true, bodyBn: true, isPinned: true, publishedAt: true },
      }),
    ]);

    // Deduplicate assigned sections (class teacher + subject teacher)
    const sectionMap = new Map<string, {
      id: string;
      name: string;
      roomNumber: string | null;
      isClassTeacher: boolean;
      studentCount: number;
      classLevel: { nameEn: string; nameBn: string };
      version: { code: string; nameEn: string; nameBn: string };
      shift: { nameEn: string; nameBn: string };
      subjects: string[];
    }>();
    for (const a of assignments) {
      const existing = sectionMap.get(a.sectionId);
      if (existing) {
        if (a.isClassTeacher) existing.isClassTeacher = true;
        if (a.subject && !existing.subjects.includes(a.subject.nameEn)) existing.subjects.push(a.subject.nameEn);
      } else {
        sectionMap.set(a.sectionId, {
          id: a.section.id,
          name: a.section.name,
          roomNumber: a.section.roomNumber,
          isClassTeacher: a.isClassTeacher,
          studentCount: a.section._count.enrollments,
          classLevel: { nameEn: a.section.classLevel.nameEn, nameBn: a.section.classLevel.nameBn },
          version: { code: a.section.version.code, nameEn: a.section.version.nameEn, nameBn: a.section.version.nameBn },
          shift: { nameEn: a.section.shift.nameEn, nameBn: a.section.shift.nameBn },
          subjects: a.subject ? [a.subject.nameEn] : [],
        });
      }
    }

    const sectionIds = Array.from(sectionMap.keys());
    const [todayAtt, homework] = await Promise.all([
      sectionIds.length > 0
        ? this.prisma.studentAttendance.findMany({
            where: { sectionId: { in: sectionIds }, date: todayDate },
            select: { sectionId: true, status: true },
          })
        : Promise.resolve([]),
      sectionIds.length > 0
        ? this.prisma.homework.findMany({
            where: { sectionId: { in: sectionIds } },
            include: {
              section: { include: { classLevel: true } },
              subject: { select: { nameEn: true, nameBn: true } },
            },
            orderBy: { createdAt: 'desc' },
            take: 6,
          })
        : Promise.resolve([]),
    ]);

    const attBySec = new Map<string, { PRESENT: number; ABSENT: number; LATE: number; LEAVE: number; total: number }>();
    for (const row of todayAtt) {
      const cur = attBySec.get(row.sectionId) || { PRESENT: 0, ABSENT: 0, LATE: 0, LEAVE: 0, total: 0 };
      cur[row.status]++;
      cur.total++;
      attBySec.set(row.sectionId, cur);
    }

    const sections = Array.from(sectionMap.values()).map((s) => ({
      ...s,
      todayAttendance: attBySec.get(s.id) || { PRESENT: 0, ABSENT: 0, LATE: 0, LEAVE: 0, total: 0 },
    }));

    const totalStudents = sections.reduce((sum, s) => sum + s.studentCount, 0);

    return {
      today: todayStr,
      profile,
      stats: {
        sectionCount: sections.length,
        totalStudents,
        periodsCount: routine.length,
        homeworkCount: homework.length,
      },
      sections,
      routine,
      homework,
      exams,
      notices,
    };
  }

  // ============================================================
  // ACADEMICS
  // ============================================================
  private async invalidateAcademicsCache() {
    await Promise.all([
      this.cache.delByPrefix('erp:academics:'),
      this.cache.del('rbac:scope-options'),
    ]);
  }

  async getAcademics(user?: RequestUser) {
    const { campus } = await this.getCampusAndYear();
    const allowedSectionIds = user ? await this.scope.getAllowedSectionIds(user) : null;

    const loadAcademics = async (sectionFilter: string[] | null) => {
      const [years, versions, shifts, classes, sections, subjects] = await Promise.all([
        this.prisma.academicYear.findMany({
          where: { campusId: campus.id },
          orderBy: { year: 'desc' },
        }),
        this.prisma.academicVersion.findMany({ orderBy: { code: 'asc' } }),
        this.prisma.shift.findMany({ orderBy: { startTime: 'asc' } }),
        this.prisma.classLevel.findMany({ orderBy: { sortOrder: 'asc' } }),
        this.prisma.section.findMany({
          where: {
            campusId: campus.id,
            ...(sectionFilter !== null ? { id: { in: sectionFilter } } : {}),
          },
          include: {
            version: true,
            shift: true,
            classLevel: true,
            _count: { select: { enrollments: true } },
          },
          orderBy: [{ classLevel: { sortOrder: 'asc' } }, { name: 'asc' }],
        }),
        this.prisma.subject.findMany({ orderBy: { code: 'asc' } }),
      ]);
      return { years, versions, shifts, classes, sections, subjects };
    };

    if (allowedSectionIds === null) {
      return this.cache.getOrSet(`erp:academics:${campus.id}`, CACHE_TTL_7_DAYS_MS, () =>
        loadAcademics(null),
      );
    }
    return loadAcademics(allowedSectionIds);
  }

  async createSection(body: {
    versionId: string;
    shiftId: string;
    classLevelId: string;
    name: string;
    capacity?: number;
    roomNumber?: string | null;
  }) {
    const { campus } = await this.getCampusAndYear();
    const cleanName = body.name.trim();
    const existing = await this.prisma.section.findFirst({
      where: {
        campusId: campus.id,
        versionId: body.versionId,
        shiftId: body.shiftId,
        classLevelId: body.classLevelId,
        name: cleanName,
      },
      include: { version: true, shift: true, classLevel: true },
    });
    if (existing) {
      throw new ConflictException(
        `Section "${cleanName}" already exists for ${existing.classLevel.nameEn} (${existing.version.nameEn}, ${existing.shift.nameEn}).`,
      );
    }

    const capacity = Number(body.capacity ?? 35);
    if (!Number.isFinite(capacity) || capacity < 1 || capacity > 200) {
      throw new BadRequestException('Section capacity must be between 1 and 200 students.');
    }

    const roomNumber = body.roomNumber?.trim() || null;
    if (roomNumber) {
      const sameShiftSections = await this.prisma.section.findMany({
        where: { campusId: campus.id, shiftId: body.shiftId, roomNumber: { not: null } },
        include: { classLevel: true, version: true, shift: true },
      });
      const roomConflict = sameShiftSections.find(
        (s) => s.roomNumber?.trim().toLowerCase() === roomNumber.toLowerCase(),
      );
      if (roomConflict) {
        throw new ConflictException(
          `Room "${roomNumber}" is already assigned to ${roomConflict.classLevel.nameEn} - ${roomConflict.name} (${roomConflict.version.nameEn}) during ${roomConflict.shift.nameEn}. Choose a different room or shift.`,
        );
      }
    }

    const created = await this.prisma.section.create({
      data: {
        campusId: campus.id,
        versionId: body.versionId,
        shiftId: body.shiftId,
        classLevelId: body.classLevelId,
        name: cleanName,
        capacity,
        roomNumber,
      },
      include: { version: true, shift: true, classLevel: true },
    });
    await this.invalidateAcademicsCache();
    return created;
  }

  async updateSection(
    id: string,
    body: {
      versionId: string;
      shiftId: string;
      classLevelId: string;
      name: string;
      capacity?: number;
      roomNumber?: string | null;
    },
  ) {
    const current = await this.prisma.section.findUnique({ where: { id } });
    if (!current) throw new NotFoundException('Section not found');

    const cleanName = body.name.trim();
    const dupName = await this.prisma.section.findFirst({
      where: {
        id: { not: id },
        campusId: current.campusId,
        versionId: body.versionId,
        shiftId: body.shiftId,
        classLevelId: body.classLevelId,
        name: cleanName,
      },
      include: { version: true, shift: true, classLevel: true },
    });
    if (dupName) {
      throw new ConflictException(
        `Section "${cleanName}" already exists for ${dupName.classLevel.nameEn} (${dupName.version.nameEn}, ${dupName.shift.nameEn}).`,
      );
    }

    const capacity = Number(body.capacity ?? current.capacity);
    if (!Number.isFinite(capacity) || capacity < 1 || capacity > 200) {
      throw new BadRequestException('Section capacity must be between 1 and 200 students.');
    }
    const activeEnrolled = await this.prisma.studentEnrollment.count({
      where: { sectionId: id, status: 'ACTIVE', student: { deletedAt: null } },
    });
    if (capacity < activeEnrolled) {
      throw new ConflictException(
        `Cannot reduce capacity to ${capacity}: ${activeEnrolled} active student(s) are currently enrolled in this section.`,
      );
    }

    const roomNumber = body.roomNumber?.trim() || null;
    if (roomNumber) {
      const sameShiftSections = await this.prisma.section.findMany({
        where: {
          id: { not: id },
          campusId: current.campusId,
          shiftId: body.shiftId,
          roomNumber: { not: null },
        },
        include: { classLevel: true, version: true, shift: true },
      });
      const roomConflict = sameShiftSections.find(
        (s) => s.roomNumber?.trim().toLowerCase() === roomNumber.toLowerCase(),
      );
      if (roomConflict) {
        throw new ConflictException(
          `Room "${roomNumber}" is already assigned to ${roomConflict.classLevel.nameEn} - ${roomConflict.name} (${roomConflict.version.nameEn}) during ${roomConflict.shift.nameEn}. Choose a different room or shift.`,
        );
      }
    }

    const updated = await this.prisma.section.update({
      where: { id },
      data: {
        versionId: body.versionId,
        shiftId: body.shiftId,
        classLevelId: body.classLevelId,
        name: cleanName,
        capacity,
        roomNumber,
      },
      include: { version: true, shift: true, classLevel: true },
    });
    await this.invalidateAcademicsCache();
    return updated;
  }

  async deleteSection(id: string, actorUserId: string) {
    const section = await this.prisma.section.findUnique({
      where: { id },
      include: {
        classLevel: { select: { nameEn: true } },
        _count: {
          select: {
            enrollments: true,
            attendanceRecords: true,
            homeworkItems: true,
            examMarks: true,
            routineSlots: true,
            kgRubricEntries: true,
            teacherAssignments: true,
          },
        },
      },
    });
    if (!section) throw new NotFoundException('Section not found');

    const reasons: string[] = [];
    const c = section._count;
    if (c.enrollments > 0) reasons.push(`${c.enrollments} enrollment(s)`);
    if (c.attendanceRecords > 0) reasons.push(`${c.attendanceRecords} attendance record(s)`);
    if (c.homeworkItems > 0) reasons.push(`${c.homeworkItems} homework item(s)`);
    if (c.examMarks > 0) reasons.push(`${c.examMarks} exam mark(s)`);
    if (c.routineSlots > 0) reasons.push(`${c.routineSlots} routine slot(s)`);
    if (c.kgRubricEntries > 0) reasons.push(`${c.kgRubricEntries} rubric entry(ies)`);
    if (c.teacherAssignments > 0) reasons.push(`${c.teacherAssignments} teacher assignment(s)`);

    if (reasons.length > 0) {
      throw new ConflictException(
        `Cannot delete section "${section.classLevel.nameEn} - ${section.name}" because it is linked to: ${reasons.join(', ')}.`,
      );
    }

    await this.prisma.section.delete({ where: { id } });
    await this.audit.log({
      actorUserId,
      action: 'SECTION_DELETED',
      targetType: 'Section',
      targetId: id,
      beforeJson: { name: section.name, roomNumber: section.roomNumber },
    });
    await this.invalidateAcademicsCache();
    return { ok: true, deletedId: id };
  }

  async createSubject(body: {
    code: string;
    nameEn: string;
    nameBn: string;
    isOptional?: boolean;
    religion?: string | null;
  }) {
    const code = body.code.trim().toUpperCase();
    const nameEn = body.nameEn.trim();
    const nameBn = body.nameBn.trim();
    await this.assertValidAndUniqueSubject({ code, nameEn, nameBn });
    const created = await this.prisma.subject.create({
      data: {
        code,
        nameEn,
        nameBn,
        isOptional: Boolean(body.isOptional),
        religion: body.religion?.trim() || null,
      },
    });
    await this.invalidateAcademicsCache();
    return created;
  }

  async updateSubject(
    id: string,
    body: {
      code: string;
      nameEn: string;
      nameBn: string;
      isOptional?: boolean;
      religion?: string | null;
    },
  ) {
    const current = await this.prisma.subject.findUnique({ where: { id } });
    if (!current) throw new NotFoundException('Subject not found');
    const code = body.code.trim().toUpperCase();
    const nameEn = body.nameEn.trim();
    const nameBn = body.nameBn.trim();
    await this.assertValidAndUniqueSubject({ code, nameEn, nameBn, excludeId: id });
    const updated = await this.prisma.subject.update({
      where: { id },
      data: {
        code,
        nameEn,
        nameBn,
        isOptional: Boolean(body.isOptional ?? current.isOptional),
        religion: body.religion?.trim() || null,
      },
    });
    await this.invalidateAcademicsCache();
    return updated;
  }

  async deleteSubject(id: string, actorUserId: string) {
    const subject = await this.prisma.subject.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            examMarks: true,
            homeworkItems: true,
            routineSlots: true,
            classSubjects: true,
            teacherAssignments: true,
          },
        },
      },
    });
    if (!subject) throw new NotFoundException('Subject not found');

    const reasons: string[] = [];
    const c = subject._count;
    if (c.examMarks > 0) reasons.push(`${c.examMarks} exam mark(s)`);
    if (c.homeworkItems > 0) reasons.push(`${c.homeworkItems} homework item(s)`);
    if (c.routineSlots > 0) reasons.push(`${c.routineSlots} routine slot(s)`);
    if (c.classSubjects > 0) reasons.push(`${c.classSubjects} class mapping(s)`);
    if (c.teacherAssignments > 0) reasons.push(`${c.teacherAssignments} teacher assignment(s)`);

    if (reasons.length > 0) {
      throw new ConflictException(
        `Cannot delete subject "${subject.nameEn} (${subject.code})" because it is linked to: ${reasons.join(', ')}.`,
      );
    }

    await this.prisma.subject.delete({ where: { id } });
    await this.audit.log({
      actorUserId,
      action: 'SUBJECT_DELETED',
      targetType: 'Subject',
      targetId: id,
      beforeJson: { code: subject.code, nameEn: subject.nameEn },
    });
    await this.invalidateAcademicsCache();
    return { ok: true, deletedId: id };
  }

  private async assertValidAndUniqueSubject(input: {
    code: string;
    nameEn: string;
    nameBn: string;
    excludeId?: string;
  }) {
    if (!/^[A-Z0-9_-]{2,20}$/.test(input.code)) {
      throw new BadRequestException(
        'Subject code must be 2–20 characters using only letters, numbers, "_" or "-" (no spaces).',
      );
    }
    const all = await this.prisma.subject.findMany({
      where: input.excludeId ? { id: { not: input.excludeId } } : undefined,
      select: { id: true, code: true, nameEn: true, nameBn: true },
    });
    const dupCode = all.find((s) => s.code.toUpperCase() === input.code);
    if (dupCode) {
      throw new ConflictException(
        `Subject code "${input.code}" already exists (${dupCode.nameEn}).`,
      );
    }
    const dupEn = all.find((s) => s.nameEn.trim().toLowerCase() === input.nameEn.toLowerCase());
    if (dupEn) {
      throw new ConflictException(
        `Subject "${input.nameEn}" already exists (code: ${dupEn.code}).`,
      );
    }
    const dupBn = all.find((s) => s.nameBn.trim() === input.nameBn);
    if (dupBn) {
      throw new ConflictException(
        `Subject "${input.nameBn}" already exists (code: ${dupBn.code}).`,
      );
    }
  }

  // ============================================================
  // STUDENTS, ADMISSION, EDIT & AUTHORIZED PICKUP
  // ============================================================
  async listStudents(
    user: RequestUser,
    filters: {
      sectionId?: string;
      classLevelId?: string;
      versionId?: string;
      versionCode?: string;
      admissionFrom?: string;
      admissionTo?: string;
      search?: string;
      page?: number;
      limit?: number;
    },
  ) {
    const { campus } = await this.getCampusAndYear();
    const allowedIds = await this.scope.getAllowedStudentIds(user);
    const usePagination =
      (typeof filters.page === 'number' && Number.isFinite(filters.page)) ||
      (typeof filters.limit === 'number' && Number.isFinite(filters.limit));

    const safeLimit = usePagination
      ? Math.min(100, Math.max(1, Math.floor(filters.limit || 15)))
      : undefined;
    const safePage = usePagination
      ? Math.max(1, Math.floor(filters.page || 1))
      : 1;

    if (allowedIds !== null && allowedIds.length === 0) {
      return usePagination
        ? { items: [], total: 0, page: safePage, limit: safeLimit!, totalPages: 1 }
        : [];
    }

    const search = filters.search?.trim();
    const isDateStr = (v?: string) => Boolean(v && /^\d{4}-\d{2}-\d{2}$/.test(v.trim()));
    const admissionDateFilter: { gte?: Date; lte?: Date } = {};
    if (isDateStr(filters.admissionFrom)) {
      admissionDateFilter.gte = new Date(`${filters.admissionFrom!.trim()}T00:00:00.000Z`);
    }
    if (isDateStr(filters.admissionTo)) {
      admissionDateFilter.lte = new Date(`${filters.admissionTo!.trim()}T23:59:59.999Z`);
    }

    const hasEnrollmentFilter = Boolean(
      filters.sectionId || filters.classLevelId || filters.versionId || filters.versionCode,
    );

    const where = {
      campusId: campus.id,
      deletedAt: null,
      ...(allowedIds !== null ? { id: { in: allowedIds } } : {}),
      ...(Object.keys(admissionDateFilter).length > 0 ? { admissionDate: admissionDateFilter } : {}),
      ...(search
        ? {
            OR: [
              { studentCode: { contains: search } },
              { nameEn: { contains: search } },
              { nameBn: { contains: search } },
              { brn: { contains: search } },
              {
                guardians: {
                  some: {
                    guardian: {
                      OR: [
                        { fullName: { contains: search } },
                        { phone: { contains: search } },
                      ],
                    },
                  },
                },
              },
            ],
          }
        : {}),
      ...(hasEnrollmentFilter
        ? {
            enrollments: {
              some: {
                status: 'ACTIVE' as const,
                ...(filters.sectionId ? { sectionId: filters.sectionId } : {}),
                ...(filters.classLevelId ? { classLevelId: filters.classLevelId } : {}),
                ...(filters.versionId ? { versionId: filters.versionId } : {}),
                ...(filters.versionCode ? { version: { code: filters.versionCode } } : {}),
              },
            },
          }
        : {}),
    };

    const include = {
      enrollments: {
        take: 1,
        orderBy: { enrolledAt: 'desc' as const },
        include: { version: true, shift: true, classLevel: true, section: true },
      },
      guardians: {
        include: { guardian: { select: { id: true, fullName: true, phone: true, email: true } } },
      },
      portalControl: { select: { isLoginEnabled: true, lastLoginAt: true } },
      authorizedPickups: { where: { isActive: true } },
    };

    if (!usePagination) {
      return this.prisma.student.findMany({
        where,
        include,
        orderBy: [{ createdAt: 'desc' }, { studentCode: 'asc' }],
      });
    }

    const [total, items] = await Promise.all([
      this.prisma.student.count({ where }),
      this.prisma.student.findMany({
        where,
        include,
        orderBy: [{ createdAt: 'desc' }, { studentCode: 'asc' }],
        skip: (safePage - 1) * safeLimit!,
        take: safeLimit!,
      }),
    ]);

    return {
      items,
      total,
      page: safePage,
      limit: safeLimit!,
      totalPages: Math.max(1, Math.ceil(total / safeLimit!)),
    };
  }

  private async generateUniqueStudentCode(year: number, verShort: string): Promise<string> {
    const prefix = `AIS-${year}-${verShort}-`;
    const latest = await this.prisma.student.findMany({
      where: { studentCode: { startsWith: prefix } },
      select: { studentCode: true },
      orderBy: { studentCode: 'desc' },
      take: 25,
    });
    let maxSeq = 0;
    for (const row of latest) {
      const num = Number(row.studentCode.replace(prefix, ''));
      if (Number.isFinite(num) && num > maxSeq) maxSeq = num;
    }
    return `${prefix}${String(maxSeq + 1).padStart(3, '0')}`;
  }

  async admitStudent(
    body: {
      nameEn: string;
      nameBn: string;
      gender: Gender;
      dateOfBirth: string;
      brn?: string;
      bloodGroup?: string;
      religion?: string;
      presentAddress?: string;
      sectionId: string;
      rollNumber?: number;
      guardianName: string;
      guardianPhone: string;
      guardianRelation?: GuardianRelation;
    },
    actorUserId: string,
  ) {
    const { campus, year } = await this.getCampusAndYear();
    const section = await this.prisma.section.findUnique({
      where: { id: body.sectionId },
      include: { version: true, classLevel: true },
    });
    if (!section) throw new NotFoundException('Selected section not found');

    // Guard: Date of birth cannot be in the future
    const dob = new Date(`${body.dateOfBirth}T00:00:00.000Z`);
    if (Number.isNaN(dob.getTime()) || dob > new Date()) {
      throw new BadRequestException('Student Date of Birth cannot be in the future.');
    }

    // Guard: Section capacity limit
    const activeCount = await this.prisma.studentEnrollment.count({
      where: { sectionId: section.id, academicYearId: year.id, status: 'ACTIVE', student: { deletedAt: null } },
    });
    if (activeCount >= section.capacity) {
      throw new ConflictException(
        `Section "${section.classLevel.nameEn} - ${section.name}" is full (${activeCount}/${section.capacity} students). Increase capacity or choose another section.`,
      );
    }

    // Guard: Duplicate roll number in same section & academic year
    if (body.rollNumber !== undefined && body.rollNumber !== null) {
      const roll = Number(body.rollNumber);
      const rollTaken = await this.prisma.studentEnrollment.findFirst({
        where: { sectionId: section.id, academicYearId: year.id, rollNumber: roll, status: 'ACTIVE', student: { deletedAt: null } },
        include: { student: { select: { nameEn: true } } },
      });
      if (rollTaken) {
        throw new ConflictException(
          `Roll number ${roll} is already assigned to ${rollTaken.student.nameEn} in ${section.classLevel.nameEn} - ${section.name}.`,
        );
      }
    }

    // Guard: Duplicate 17-digit BRN across students
    const brnClean = body.brn?.trim() || null;
    if (brnClean) {
      const dupBrn = await this.prisma.student.findFirst({
        where: { brn: brnClean, deletedAt: null },
        select: { studentCode: true, nameEn: true },
      });
      if (dupBrn) {
        throw new ConflictException(
          `Birth Registration Number (BRN) is already registered to ${dupBrn.nameEn} (${dupBrn.studentCode}).`,
        );
      }
    }

    const verShort = section.version.code === 'ENGLISH' ? 'EV' : 'BV';
    const studentCode = await this.generateUniqueStudentCode(year.year, verShort);

    const partA = crypto.randomBytes(2).toString('hex').toUpperCase();
    const partB = crypto.randomBytes(2).toString('hex').toUpperCase();
    const plainClaimCode = `AIS-${partA}-${partB}`;
    const claimHash = crypto.createHash('sha256').update(plainClaimCode).digest('hex');

    const created = await this.prisma.$transaction(async (tx) => {
      const student = await tx.student.create({
        data: {
          campusId: campus.id,
          studentCode,
          nameEn: body.nameEn.trim(),
          nameBn: body.nameBn.trim(),
          gender: body.gender,
          dateOfBirth: new Date(`${body.dateOfBirth}T00:00:00.000Z`),
          brn: body.brn?.trim() || null,
          bloodGroup: body.bloodGroup?.trim() || null,
          religion: body.religion?.trim() || null,
          presentAddress: body.presentAddress?.trim() || null,
          admissionDate: new Date(),
        },
      });

      await tx.studentEnrollment.create({
        data: {
          studentId: student.id,
          academicYearId: year.id,
          versionId: section.versionId,
          shiftId: section.shiftId,
          classLevelId: section.classLevelId,
          sectionId: section.id,
          rollNumber: body.rollNumber ? Number(body.rollNumber) : null,
        },
      });

      const guardian = await tx.guardian.create({
        data: {
          fullName: body.guardianName.trim(),
          phone: body.guardianPhone.trim(),
        },
      });

      await tx.studentGuardian.create({
        data: {
          studentId: student.id,
          guardianId: guardian.id,
          relation: body.guardianRelation ?? 'FATHER',
          isPrimary: true,
          isAuthorizedPickup: true,
          canManageStudentLogin: true,
        },
      });

      await tx.studentPortalControl.create({
        data: {
          studentId: student.id,
          isLoginEnabled: false,
          allowedModulesJson: ['MY_DAY', 'HOMEWORK', 'STUDY_MATERIALS', 'ATTENDANCE_BADGES', 'NOTICES'],
        },
      });

      await tx.parentClaimCode.create({
        data: {
          studentId: student.id,
          codeHash: claimHash,
          hint: `AIS-****-${partB.slice(-2)}`,
          expiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
          createdBy: actorUserId,
        },
      });

      return student;
    });

    await this.audit.log({
      actorUserId,
      action: 'STUDENT_ADMITTED',
      targetType: 'Student',
      targetId: created.id,
      afterJson: { studentCode, nameEn: created.nameEn, sectionId: section.id },
    });
    await this.invalidateAcademicsCache();

    return { student: created, claimCode: plainClaimCode };
  }

  async updateStudent(
    user: RequestUser,
    id: string,
    body: {
      nameEn?: string;
      nameBn?: string;
      gender?: Gender;
      dateOfBirth?: string;
      brn?: string | null;
      bloodGroup?: string | null;
      religion?: string | null;
      presentAddress?: string | null;
      medicalNotes?: string | null;
    },
  ) {
    await this.scope.assertStudentAccess(user, id);
    const existing = await this.prisma.student.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Student not found');

    if (body.dateOfBirth) {
      const dob = new Date(`${body.dateOfBirth}T00:00:00.000Z`);
      if (Number.isNaN(dob.getTime()) || dob > new Date()) {
        throw new BadRequestException('Student Date of Birth cannot be in the future.');
      }
    }

    if (body.brn !== undefined) {
      const brnClean = body.brn?.trim() || null;
      if (brnClean) {
        const dupBrn = await this.prisma.student.findFirst({
          where: { id: { not: id }, brn: brnClean, deletedAt: null },
          select: { studentCode: true, nameEn: true },
        });
        if (dupBrn) {
          throw new ConflictException(
            `Birth Registration Number (BRN) is already registered to ${dupBrn.nameEn} (${dupBrn.studentCode}).`,
          );
        }
      }
    }

    const updated = await this.prisma.student.update({
      where: { id },
      data: {
        ...(body.nameEn ? { nameEn: body.nameEn.trim() } : {}),
        ...(body.nameBn ? { nameBn: body.nameBn.trim() } : {}),
        ...(body.gender ? { gender: body.gender } : {}),
        ...(body.dateOfBirth ? { dateOfBirth: new Date(`${body.dateOfBirth}T00:00:00.000Z`) } : {}),
        ...(body.brn !== undefined ? { brn: body.brn?.trim() || null } : {}),
        ...(body.bloodGroup !== undefined ? { bloodGroup: body.bloodGroup?.trim() || null } : {}),
        ...(body.religion !== undefined ? { religion: body.religion?.trim() || null } : {}),
        ...(body.presentAddress !== undefined ? { presentAddress: body.presentAddress?.trim() || null } : {}),
        ...(body.medicalNotes !== undefined ? { medicalNotes: body.medicalNotes?.trim() || null } : {}),
      },
    });

    await this.audit.log({
      actorUserId: user.userId,
      action: 'STUDENT_UPDATED',
      targetType: 'Student',
      targetId: id,
      beforeJson: { nameEn: existing.nameEn, brn: existing.brn },
      afterJson: { nameEn: updated.nameEn, brn: updated.brn },
    });
    return updated;
  }

  async deleteStudent(id: string, actorUserId: string) {
    const existing = await this.prisma.student.findFirst({ where: { id, deletedAt: null } });
    if (!existing) throw new NotFoundException('Student not found.');
    await this.prisma.student.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });
    await this.audit.log({
      actorUserId,
      action: 'STUDENT_ARCHIVED',
      targetType: 'Student',
      targetId: id,
    });
    await this.invalidateAcademicsCache();
    return { ok: true };
  }

  // Authorized Pickup & Gate Verification
  async listPickups(user: RequestUser, studentId: string) {
    await this.scope.assertStudentAccess(user, studentId);
    return this.prisma.authorizedPickup.findMany({
      where: { studentId, isActive: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createPickup(
    user: RequestUser,
    studentId: string,
    body: { fullName: string; relation: string; phone: string; nid?: string },
  ) {
    await this.scope.assertStudentAccess(user, studentId);
    const student = await this.prisma.student.findUnique({ where: { id: studentId } });
    if (!student) throw new NotFoundException('Student not found');
    const phone = body.phone.trim();
    const dupPickup = await this.prisma.authorizedPickup.findFirst({
      where: { studentId, phone, isActive: true },
    });
    if (dupPickup) {
      throw new ConflictException(
        `Pickup person "${dupPickup.fullName}" with phone ${phone} is already authorized for this student.`,
      );
    }
    const qrToken = `AIS-PK-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const row = await this.prisma.authorizedPickup.create({
      data: {
        studentId,
        fullName: body.fullName.trim(),
        relation: body.relation.trim(),
        phone,
        nid: body.nid?.trim() || null,
        qrToken,
      },
    });
    await this.audit.log({
      actorUserId: user.userId,
      action: 'PICKUP_PERSON_ADDED',
      targetType: 'AuthorizedPickup',
      targetId: row.id,
      afterJson: { studentId, fullName: row.fullName, qrToken },
    });
    return row;
  }

  async deletePickup(user: RequestUser, pickupId: string) {
    const pickup = await this.prisma.authorizedPickup.findUnique({ where: { id: pickupId } });
    if (!pickup) throw new NotFoundException('Pickup authorization not found');
    await this.scope.assertStudentAccess(user, pickup.studentId);
    await this.prisma.authorizedPickup.update({
      where: { id: pickupId },
      data: { isActive: false },
    });
    await this.audit.log({
      actorUserId: user.userId,
      action: 'PICKUP_PERSON_REVOKED',
      targetType: 'AuthorizedPickup',
      targetId: pickupId,
    });
    return { ok: true };
  }

  async verifyPickupQr(qrToken: string) {
    const token = qrToken.trim().toUpperCase();
    const record = await this.prisma.authorizedPickup.findUnique({
      where: { qrToken: token },
      include: {
        student: {
          include: {
            enrollments: {
              take: 1,
              orderBy: { enrolledAt: 'desc' },
              include: { classLevel: true, section: true, version: true },
            },
          },
        },
      },
    });
    if (!record || !record.isActive || !record.student.isActive || record.student.deletedAt) {
      return { valid: false, message: 'Pickup pass is invalid, revoked, or expired.' };
    }
    const enr = record.student.enrollments[0];
    return {
      valid: true,
      pickupPerson: {
        fullName: record.fullName,
        relation: record.relation,
        phone: record.phone,
        photoUrl: record.photoUrl,
        qrToken: record.qrToken,
      },
      student: {
        studentCode: record.student.studentCode,
        nameEn: record.student.nameEn,
        nameBn: record.student.nameBn,
        photoUrl: record.student.photoUrl,
        classNameEn: enr?.classLevel.nameEn ?? '',
        sectionName: enr?.section.name ?? '',
        versionCode: enr?.version.code ?? '',
      },
    };
  }

  // ============================================================
  // ATTENDANCE (Scope-checked!)
  // ============================================================
  async getAttendanceSheet(user: RequestUser, sectionId: string, dateStr: string) {
    await this.scope.assertSectionAccess(user, sectionId);
    const date = new Date(`${dateStr}T00:00:00.000Z`);
    const enrollments = await this.prisma.studentEnrollment.findMany({
      where: { sectionId, status: 'ACTIVE', student: { deletedAt: null } },
      include: {
        student: { select: { id: true, studentCode: true, nameEn: true, nameBn: true } },
      },
      orderBy: [{ rollNumber: 'asc' }, { student: { nameEn: 'asc' } }],
    });

    const records = await this.prisma.studentAttendance.findMany({
      where: { sectionId, date },
    });
    const byStudent = new Map(records.map((r) => [r.studentId, r]));

    return enrollments.map((e) => {
      const rec = byStudent.get(e.studentId);
      return {
        studentId: e.studentId,
        studentCode: e.student.studentCode,
        nameEn: e.student.nameEn,
        nameBn: e.student.nameBn,
        rollNumber: e.rollNumber,
        status: rec?.status ?? 'PRESENT',
        remark: rec?.remark ?? '',
      };
    });
  }

  async saveAttendanceBulk(
    user: RequestUser,
    body: {
      sectionId: string;
      date: string;
      items: Array<{ studentId: string; status: AttendanceStatus; remark?: string | null }>;
    },
  ) {
    await this.scope.assertSectionAccess(user, body.sectionId);
    const date = new Date(`${body.date}T00:00:00.000Z`);
    await this.prisma.$transaction(
      body.items.map((item) =>
        this.prisma.studentAttendance.upsert({
          where: { studentId_date: { studentId: item.studentId, date } },
          update: { status: item.status, remark: item.remark || null, markedById: user.userId },
          create: {
            studentId: item.studentId,
            sectionId: body.sectionId,
            date,
            status: item.status,
            remark: item.remark || null,
            markedById: user.userId,
          },
        }),
      ),
    );
    return { saved: body.items.length, date: body.date };
  }

  async getStudentAttendanceSummary(user: RequestUser, studentId: string) {
    await this.scope.assertStudentAccess(user, studentId);
    return this.getStudentAttendanceSummaryInternal(studentId);
  }

  private async getStudentAttendanceSummaryInternal(studentId: string) {
    const records = await this.prisma.studentAttendance.findMany({
      where: { studentId },
      orderBy: { date: 'desc' },
      take: 30,
    });
    const counts = { PRESENT: 0, ABSENT: 0, LATE: 0, LEAVE: 0 };
    for (const r of records) counts[r.status]++;
    return { counts, recent: records };
  }

  // ============================================================
  // DIGITAL DIARY / HOMEWORK (Scope-checked!)
  // ============================================================
  async listHomework(user: RequestUser, sectionId?: string) {
    const allowedSections = await this.scope.getAllowedSectionIds(user);
    if (sectionId) {
      await this.scope.assertSectionAccess(user, sectionId);
    } else if (allowedSections !== null && allowedSections.length === 0) {
      return [];
    }

    return this.prisma.homework.findMany({
      where: sectionId
        ? { sectionId }
        : allowedSections !== null
          ? { sectionId: { in: allowedSections } }
          : undefined,
      include: {
        section: { include: { classLevel: true, version: true } },
        subject: true,
        author: { select: { fullName: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async createHomework(
    user: RequestUser,
    body: {
      sectionId: string;
      subjectId?: string | null;
      titleEn: string;
      titleBn: string;
      bodyEn: string;
      bodyBn: string;
      dueDate?: string | null;
    },
  ) {
    await this.scope.assertSectionAccess(user, body.sectionId);
    return this.prisma.homework.create({
      data: {
        sectionId: body.sectionId,
        subjectId: body.subjectId || null,
        authorId: user.userId,
        titleEn: body.titleEn.trim(),
        titleBn: body.titleBn.trim(),
        bodyEn: body.bodyEn.trim(),
        bodyBn: body.bodyBn.trim(),
        dueDate: body.dueDate ? new Date(`${body.dueDate}T00:00:00.000Z`) : null,
      },
    });
  }

  async updateHomework(
    user: RequestUser,
    id: string,
    body: {
      sectionId: string;
      subjectId?: string | null;
      titleEn: string;
      titleBn: string;
      bodyEn: string;
      bodyBn: string;
      dueDate?: string | null;
    },
  ) {
    const existing = await this.prisma.homework.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Homework not found.');
    await this.scope.assertSectionAccess(user, existing.sectionId);
    await this.scope.assertSectionAccess(user, body.sectionId);
    return this.prisma.homework.update({
      where: { id },
      data: {
        sectionId: body.sectionId,
        subjectId: body.subjectId || null,
        titleEn: body.titleEn.trim(),
        titleBn: body.titleBn.trim(),
        bodyEn: body.bodyEn.trim(),
        bodyBn: body.bodyBn.trim(),
        dueDate: body.dueDate ? new Date(`${body.dueDate}T00:00:00.000Z`) : null,
      },
    });
  }

  async deleteHomework(user: RequestUser, id: string) {
    const hw = await this.prisma.homework.findUnique({ where: { id } });
    if (!hw) throw new NotFoundException('Homework not found');
    await this.scope.assertSectionAccess(user, hw.sectionId);
    await this.prisma.homework.delete({ where: { id } });
    return { ok: true };
  }

  // ============================================================
  // NOTICE BOARD CMS
  // ============================================================
  async listAllNotices() {
    const { campus } = await this.getCampusAndYear();
    return this.prisma.notice.findMany({
      where: { campusId: campus.id },
      orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async createNotice(
    body: {
      titleEn: string;
      titleBn: string;
      bodyEn: string;
      bodyBn: string;
      audience: 'PUBLIC' | 'ALL_PORTAL' | 'STAFF';
      isPinned?: boolean;
      isPublished?: boolean;
    },
    actorUserId: string,
  ) {
    const { campus } = await this.getCampusAndYear();
    const baseSlug = body.titleEn
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 60);
    const slug = `${baseSlug || 'notice'}-${Date.now().toString(36)}`;

    return this.prisma.notice.create({
      data: {
        campusId: campus.id,
        authorId: actorUserId,
        slug,
        titleEn: body.titleEn.trim(),
        titleBn: body.titleBn.trim(),
        bodyEn: body.bodyEn.trim(),
        bodyBn: body.bodyBn.trim(),
        audience: body.audience,
        isPinned: Boolean(body.isPinned),
        isPublished: body.isPublished ?? true,
        publishedAt: body.isPublished === false ? null : new Date(),
      },
    });
  }

  async updateNotice(
    id: string,
    body: {
      titleEn: string;
      titleBn: string;
      bodyEn: string;
      bodyBn: string;
      audience: 'PUBLIC' | 'ALL_PORTAL' | 'STAFF';
      isPinned?: boolean;
      isPublished?: boolean;
    },
  ) {
    const existing = await this.prisma.notice.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Notice not found.');
    return this.prisma.notice.update({
      where: { id },
      data: {
        titleEn: body.titleEn.trim(),
        titleBn: body.titleBn.trim(),
        bodyEn: body.bodyEn.trim(),
        bodyBn: body.bodyBn.trim(),
        audience: body.audience,
        isPinned: Boolean(body.isPinned),
        isPublished: body.isPublished ?? existing.isPublished,
        publishedAt: (body.isPublished ?? existing.isPublished) ? (existing.publishedAt ?? new Date()) : null,
      },
    });
  }

  async deleteNotice(id: string) {
    const existing = await this.prisma.notice.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Notice not found.');
    await this.prisma.notice.delete({ where: { id } });
    return { ok: true };
  }

  // ============================================================
  // FEES, INVOICING, SAFE PAYMENT & AUDITABLE VOID/REVERSAL
  // ============================================================
  async listInvoices(user: RequestUser, filters: { status?: string; studentId?: string }) {
    const allowedIds = await this.scope.getAllowedStudentIds(user);
    if (filters.studentId) {
      await this.scope.assertStudentAccess(user, filters.studentId);
    } else if (allowedIds !== null && allowedIds.length === 0) {
      return [];
    }

    const { campus } = await this.getCampusAndYear();
    const rows = await this.prisma.feeInvoice.findMany({
      where: {
        campusId: campus.id,
        ...(filters.status
          ? { status: filters.status as 'UNPAID' | 'PARTIAL' | 'PAID' | 'VOID' }
          : {}),
        ...(filters.studentId
          ? { studentId: filters.studentId }
          : allowedIds !== null
            ? { studentId: { in: allowedIds } }
            : {}),
      },
      include: {
        student: {
          select: {
            id: true,
            studentCode: true,
            nameEn: true,
            nameBn: true,
            enrollments: {
              take: 1,
              orderBy: { enrolledAt: 'desc' },
              include: { classLevel: true, version: true, section: true },
            },
          },
        },
        payments: { orderBy: { paidAt: 'desc' } },
      },
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
    });

    return rows.map((r) => ({
      ...r,
      amountDue: Number(r.amountDue),
      discount: Number(r.discount),
      amountPaid: Number(r.amountPaid),
      balance: Math.max(0, Number(r.amountDue) - Number(r.discount) - Number(r.amountPaid)),
      payments: r.payments.map((p) => ({ ...p, amount: Number(p.amount) })),
    }));
  }

  private async listInvoicesForStudentInternal(studentId: string) {
    const rows = await this.prisma.feeInvoice.findMany({
      where: { studentId },
      include: { payments: { where: { voidedAt: null }, orderBy: { paidAt: 'desc' } } },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((r) => ({
      id: r.id,
      invoiceNo: r.invoiceNo,
      title: r.title,
      billingPeriod: r.billingPeriod,
      amountDue: Number(r.amountDue),
      discount: Number(r.discount),
      amountPaid: Number(r.amountPaid),
      balance: Math.max(0, Number(r.amountDue) - Number(r.discount) - Number(r.amountPaid)),
      status: r.status,
      payments: r.payments.map((p) => ({
        receiptNo: p.receiptNo,
        amount: Number(p.amount),
        method: p.method,
        paidAt: p.paidAt,
      })),
    }));
  }

  async generateSectionInvoices(
    body: {
      sectionId: string;
      title: string;
      billingPeriod: string;
      amountDue: number;
      discount?: number;
      dueDate?: string | null;
    },
    actorUserId: string,
  ) {
    const { campus } = await this.getCampusAndYear();
    const amountDue = Number(body.amountDue);
    const discount = Number(body.discount ?? 0);
    if (amountDue <= 0) throw new BadRequestException('Invoice amount must be greater than zero.');
    if (discount < 0 || discount >= amountDue) {
      throw new BadRequestException(
        `Discount (৳${discount}) cannot be negative or greater than/equal to amount due (৳${amountDue}).`,
      );
    }
    const enrollments = await this.prisma.studentEnrollment.findMany({
      where: { sectionId: body.sectionId, status: 'ACTIVE', student: { deletedAt: null } },
      select: { studentId: true },
    });

    let created = 0;
    let skipped = 0;
    for (const e of enrollments) {
      const exists = await this.prisma.feeInvoice.findFirst({
        where: {
          studentId: e.studentId,
          billingPeriod: body.billingPeriod,
          title: body.title.trim(),
        },
      });
      if (exists) {
        skipped++;
        continue;
      }
      const invoiceNo = `AIS-INV-${body.billingPeriod.replace('-', '')}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
      await this.prisma.feeInvoice.create({
        data: {
          campusId: campus.id,
          studentId: e.studentId,
          invoiceNo,
          title: body.title.trim(),
          billingPeriod: body.billingPeriod,
          amountDue: body.amountDue,
          discount: body.discount ?? 0,
          dueDate: body.dueDate ? new Date(`${body.dueDate}T00:00:00.000Z`) : null,
        },
      });
      created++;
    }

    await this.audit.log({
      actorUserId,
      action: 'SECTION_INVOICES_GENERATED',
      targetType: 'Section',
      targetId: body.sectionId,
      afterJson: { title: body.title, created, skipped },
    });

    return { created, skipped };
  }

  async collectPayment(
    body: {
      invoiceId: string;
      amount: number;
      method: PaymentMethod;
      txReference?: string | null;
      note?: string | null;
    },
    actorUserId: string,
  ) {
    const amt = Number(body.amount);
    if (amt <= 0) throw new BadRequestException('Payment amount must be greater than zero');

    const result = await this.prisma.$transaction(async (tx) => {
      const inv = await tx.feeInvoice.findUnique({
        where: { id: body.invoiceId },
        include: { student: true },
      });
      if (!inv) throw new NotFoundException('Invoice not found');
      if (inv.status === 'VOID') throw new BadRequestException('Cannot collect payment on a voided invoice');

      const netDue = Number(inv.amountDue) - Number(inv.discount);
      const balance = Math.max(0, netDue - Number(inv.amountPaid));
      // P0 Overpayment guard
      if (amt > balance) {
        throw new BadRequestException(
          `Payment (৳${amt}) exceeds remaining balance (৳${balance}).`,
        );
      }

      const nextPaid = Number(inv.amountPaid) + amt;
      const status = nextPaid >= netDue ? 'PAID' : 'PARTIAL';
      const receiptNo = `AIS-RCP-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

      const payment = await tx.feePayment.create({
        data: {
          invoiceId: inv.id,
          receiptNo,
          amount: amt,
          method: body.method,
          txReference: body.txReference?.trim() || null,
          note: body.note?.trim() || null,
          collectedById: actorUserId,
        },
      });

      const updatedInv = await tx.feeInvoice.update({
        where: { id: inv.id },
        data: { amountPaid: nextPaid, status },
      });

      await tx.cashbookEntry.create({
        data: {
          campusId: inv.campusId,
          type: 'INCOME',
          category: 'Student Fees',
          title: `${inv.title} — ${inv.student.nameEn} (${receiptNo})`,
          amount: amt,
          method: body.method,
          entryDate: new Date(),
          note: body.txReference?.trim() || null,
          recordedById: actorUserId,
        },
      });

      return { payment: { ...payment, amount: Number(payment.amount) }, invoice: updatedInv };
    });

    await this.audit.log({
      actorUserId,
      action: 'FEE_PAYMENT_COLLECTED',
      targetType: 'FeePayment',
      targetId: result.payment.id,
      afterJson: { receiptNo: result.payment.receiptNo, amount: amt, method: body.method },
    });

    return result;
  }

  /** Auditable Receipt Void / Reversal — NEVER hard-deletes paid receipts! */
  async voidPayment(paymentId: string, reason: string, actorUserId: string) {
    const result = await this.prisma.$transaction(async (tx) => {
      const payment = await tx.feePayment.findUnique({
        where: { id: paymentId },
        include: { invoice: { include: { student: true } } },
      });
      if (!payment) throw new NotFoundException('Payment receipt not found');
      if (payment.voidedAt) throw new BadRequestException('This receipt is already voided');

      const amt = Number(payment.amount);
      await tx.feePayment.update({
        where: { id: paymentId },
        data: { voidedAt: new Date(), voidReason: reason.trim(), voidedById: actorUserId },
      });

      const inv = payment.invoice;
      const nextPaid = Math.max(0, Number(inv.amountPaid) - amt);
      const netDue = Number(inv.amountDue) - Number(inv.discount);
      const nextStatus = nextPaid <= 0 ? 'UNPAID' : nextPaid >= netDue ? 'PAID' : 'PARTIAL';

      const updatedInv = await tx.feeInvoice.update({
        where: { id: inv.id },
        data: { amountPaid: nextPaid, status: nextStatus },
      });

      // Post counter-entry in Cashbook so ledger stays balanced & auditable
      await tx.cashbookEntry.create({
        data: {
          campusId: inv.campusId,
          type: 'EXPENSE',
          category: 'Receipt Reversal',
          title: `VOID ${payment.receiptNo} — ${inv.student.nameEn}`,
          amount: amt,
          method: payment.method,
          entryDate: new Date(),
          note: `Reversal reason: ${reason.trim()}`,
          recordedById: actorUserId,
        },
      });

      return { receiptNo: payment.receiptNo, reversedAmount: amt, newInvoiceStatus: updatedInv.status };
    });

    await this.audit.log({
      actorUserId,
      action: 'FEE_PAYMENT_VOIDED',
      targetType: 'FeePayment',
      targetId: paymentId,
      afterJson: { ...result, reason },
    });

    return result;
  }

  // ============================================================
  // ACCOUNTS CASHBOOK (Income & Expense)
  // ============================================================
  async listCashbook() {
    const { campus } = await this.getCampusAndYear();
    const entries = await this.prisma.cashbookEntry.findMany({
      where: { campusId: campus.id },
      orderBy: [{ entryDate: 'desc' }, { createdAt: 'desc' }],
      include: { recordedBy: { select: { fullName: true } } },
    });
    const normalized = entries.map((e) => ({ ...e, amount: Number(e.amount) }));
    const totalIncome = normalized
      .filter((e) => e.type === 'INCOME')
      .reduce((s, e) => s + e.amount, 0);
    const totalExpense = normalized
      .filter((e) => e.type === 'EXPENSE')
      .reduce((s, e) => s + e.amount, 0);
    return {
      summary: { totalIncome, totalExpense, netBalance: totalIncome - totalExpense },
      entries: normalized,
    };
  }

  async createCashbookEntry(
    body: {
      type: CashbookType;
      category: string;
      title: string;
      amount: number;
      method: PaymentMethod;
      entryDate: string;
      note?: string | null;
    },
    actorUserId: string,
  ) {
    const { campus } = await this.getCampusAndYear();
    const row = await this.prisma.cashbookEntry.create({
      data: {
        campusId: campus.id,
        type: body.type,
        category: body.category.trim(),
        title: body.title.trim(),
        amount: body.amount,
        method: body.method,
        entryDate: new Date(`${body.entryDate}T00:00:00.000Z`),
        note: body.note?.trim() || null,
        recordedById: actorUserId,
      },
    });
    return { ...row, amount: Number(row.amount) };
  }

  async updateCashbookEntry(
    id: string,
    body: {
      type: CashbookType;
      category: string;
      title: string;
      amount: number;
      method: PaymentMethod;
      entryDate: string;
      note?: string | null;
    },
  ) {
    const existing = await this.prisma.cashbookEntry.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Cashbook entry not found.');
    const row = await this.prisma.cashbookEntry.update({
      where: { id },
      data: {
        type: body.type,
        category: body.category.trim(),
        title: body.title.trim(),
        amount: body.amount,
        method: body.method,
        entryDate: new Date(`${body.entryDate}T00:00:00.000Z`),
        note: body.note?.trim() || null,
      },
    });
    return { ...row, amount: Number(row.amount) };
  }

  async deleteCashbookEntry(id: string) {
    const existing = await this.prisma.cashbookEntry.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Cashbook entry not found.');
    await this.prisma.cashbookEntry.delete({ where: { id } });
    return { ok: true };
  }

  // ============================================================
  // EXAMS, MARKS & BD GPA 5.0 REPORT CARDS (Scope-checked!)
  // ============================================================
  async listExams() {
    const { campus } = await this.getCampusAndYear();
    return this.prisma.exam.findMany({
      where: { campusId: campus.id },
      include: { _count: { select: { marks: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createExam(body: {
    nameEn: string;
    nameBn: string;
    termCode: string;
    startDate?: string | null;
  }) {
    const { campus, year } = await this.getCampusAndYear();
    const termCode = body.termCode.trim().toUpperCase();
    const dupExam = await this.prisma.exam.findFirst({
      where: { campusId: campus.id, academicYearId: year.id, termCode },
    });
    if (dupExam) {
      throw new ConflictException(
        `An exam for term "${termCode}" already exists in ${year.name} (${dupExam.nameEn}).`,
      );
    }
    return this.prisma.exam.create({
      data: {
        campusId: campus.id,
        academicYearId: year.id,
        nameEn: body.nameEn.trim(),
        nameBn: body.nameBn.trim(),
        termCode,
        startDate: body.startDate ? new Date(`${body.startDate}T00:00:00.000Z`) : null,
      },
    });
  }

  async updateExam(
    id: string,
    body: { nameEn: string; nameBn: string; termCode: string; startDate?: string | null },
  ) {
    const existing = await this.prisma.exam.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Exam not found.');
    const termCode = body.termCode.trim().toUpperCase();
    const dupExam = await this.prisma.exam.findFirst({
      where: {
        campusId: existing.campusId,
        academicYearId: existing.academicYearId,
        termCode,
        id: { not: id },
      },
    });
    if (dupExam) {
      throw new ConflictException(
        `An exam for term "${termCode}" already exists in this academic year (${dupExam.nameEn}).`,
      );
    }
    return this.prisma.exam.update({
      where: { id },
      data: {
        nameEn: body.nameEn.trim(),
        nameBn: body.nameBn.trim(),
        termCode,
        startDate: body.startDate ? new Date(`${body.startDate}T00:00:00.000Z`) : null,
      },
    });
  }

  async toggleExamPublish(id: string, isPublished: boolean, actorUserId: string) {
    const updated = await this.prisma.exam.update({
      where: { id },
      data: { isPublished },
    });
    await this.audit.log({
      actorUserId,
      action: isPublished ? 'EXAM_RESULT_PUBLISHED' : 'EXAM_RESULT_UNPUBLISHED',
      targetType: 'Exam',
      targetId: id,
    });
    return updated;
  }

  async getExamMarksSheet(
    user: RequestUser,
    examId: string,
    sectionId: string,
    subjectId: string,
  ) {
    await this.scope.assertSectionAccess(user, sectionId);
    const enrollments = await this.prisma.studentEnrollment.findMany({
      where: { sectionId, status: 'ACTIVE', student: { deletedAt: null } },
      include: {
        student: { select: { id: true, studentCode: true, nameEn: true, nameBn: true } },
      },
      orderBy: [{ rollNumber: 'asc' }, { student: { nameEn: 'asc' } }],
    });
    const marks = await this.prisma.examMark.findMany({
      where: { examId, sectionId, subjectId },
    });
    const byStudent = new Map(marks.map((m) => [m.studentId, m]));

    return enrollments.map((e) => {
      const m = byStudent.get(e.studentId);
      return {
        studentId: e.studentId,
        studentCode: e.student.studentCode,
        nameEn: e.student.nameEn,
        nameBn: e.student.nameBn,
        rollNumber: e.rollNumber,
        writtenMarks: m ? Number(m.writtenMarks) : 0,
        oralMarks: m ? Number(m.oralMarks) : 0,
        ctMarks: m ? Number(m.ctMarks) : 0,
        totalMarks: m ? Number(m.totalMarks) : 0,
        fullMarks: m ? Number(m.fullMarks) : 100,
        grade: m?.grade ?? '—',
        gpa: m ? Number(m.gpa) : 0,
      };
    });
  }

  async saveMarksBulk(
    user: RequestUser,
    body: {
      examId: string;
      sectionId: string;
      subjectId: string;
      fullMarks?: number;
      items: Array<{
        studentId: string;
        writtenMarks: number;
        oralMarks: number;
        ctMarks: number;
        remark?: string | null;
      }>;
    },
  ) {
    await this.scope.assertSectionAccess(user, body.sectionId);
    const exam = await this.prisma.exam.findUnique({ where: { id: body.examId } });
    if (!exam) throw new NotFoundException('Exam not found');
    const canEditPublished =
      user.activeRoleCode === 'SUPER_ADMIN' ||
      user.effectivePermissions.includes('exams.marks.edit_after_publish');
    if (exam.isPublished && !canEditPublished) {
      throw new ForbiddenException(
        'Cannot modify marks on an already published exam. Ask Admin/Principal to unpublish or grant Edit After Publish permission.',
      );
    }
    const fullMarks = Number(body.fullMarks ?? 100);
    if (fullMarks <= 0) throw new BadRequestException('Full marks must be greater than zero.');
    for (const it of body.items) {
      const w = Number(it.writtenMarks);
      const o = Number(it.oralMarks);
      const c = Number(it.ctMarks);
      if (w < 0 || o < 0 || c < 0) {
        throw new BadRequestException('Marks cannot be negative.');
      }
      if (w + o + c > fullMarks) {
        throw new BadRequestException(
          `Total marks (${w + o + c}) cannot exceed full marks (${fullMarks}).`,
        );
      }
    }
    await this.prisma.$transaction(
      body.items.map((it) => {
        const total = Number(it.writtenMarks) + Number(it.oralMarks) + Number(it.ctMarks);
        const { grade, gpa } = calculateBdGrade(total, fullMarks);
        return this.prisma.examMark.upsert({
          where: {
            examId_studentId_subjectId: {
              examId: body.examId,
              studentId: it.studentId,
              subjectId: body.subjectId,
            },
          },
          update: {
            writtenMarks: it.writtenMarks,
            oralMarks: it.oralMarks,
            ctMarks: it.ctMarks,
            totalMarks: total,
            fullMarks,
            grade,
            gpa,
            remark: it.remark || null,
          },
          create: {
            examId: body.examId,
            studentId: it.studentId,
            sectionId: body.sectionId,
            subjectId: body.subjectId,
            writtenMarks: it.writtenMarks,
            oralMarks: it.oralMarks,
            ctMarks: it.ctMarks,
            totalMarks: total,
            fullMarks,
            grade,
            gpa,
            remark: it.remark || null,
          },
        });
      }),
    );
    return { saved: body.items.length };
  }

  async getStudentPublishedReports(user: RequestUser, studentId: string) {
    await this.scope.assertStudentAccess(user, studentId);
    return this.getStudentPublishedReportsInternal(studentId);
  }

  private async getStudentPublishedReportsInternal(studentId: string) {
    const marks = await this.prisma.examMark.findMany({
      where: { studentId, exam: { isPublished: true } },
      include: { exam: true, subject: true },
      orderBy: [{ exam: { createdAt: 'desc' } }, { subject: { code: 'asc' } }],
    });

    const grouped = new Map<
      string,
      {
        examId: string;
        examNameEn: string;
        examNameBn: string;
        subjects: Array<{
          subjectNameEn: string;
          subjectNameBn: string;
          writtenMarks: number;
          oralMarks: number;
          ctMarks: number;
          totalMarks: number;
          fullMarks: number;
          grade: string;
          gpa: number;
        }>;
        averageGpa: number;
        failed: boolean;
      }
    >();

    for (const m of marks) {
      let g = grouped.get(m.examId);
      if (!g) {
        g = {
          examId: m.examId,
          examNameEn: m.exam.nameEn,
          examNameBn: m.exam.nameBn,
          subjects: [],
          averageGpa: 0,
          failed: false,
        };
        grouped.set(m.examId, g);
      }
      g.subjects.push({
        subjectNameEn: m.subject.nameEn,
        subjectNameBn: m.subject.nameBn,
        writtenMarks: Number(m.writtenMarks),
        oralMarks: Number(m.oralMarks),
        ctMarks: Number(m.ctMarks),
        totalMarks: Number(m.totalMarks),
        fullMarks: Number(m.fullMarks),
        grade: m.grade,
        gpa: Number(m.gpa),
      });
      if (m.grade === 'F') g.failed = true;
    }

    return Array.from(grouped.values()).map((g) => ({
      ...g,
      averageGpa:
        g.failed || g.subjects.length === 0
          ? 0
          : Number(
              (g.subjects.reduce((acc, s) => acc + s.gpa, 0) / g.subjects.length).toFixed(2),
            ),
    }));
  }

  // ============================================================
  // HR / STAFF DIRECTORY
  // ============================================================
  async listStaff() {
    const { campus } = await this.getCampusAndYear();
    return this.prisma.user.findMany({
      where: { campusId: campus.id, accountType: 'STAFF', deletedAt: null },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        photoUrl: true,
        isActive: true,
        lastLoginAt: true,
        staffProfile: {
          select: {
            employeeCode: true,
            designation: true,
            department: true,
            joiningDate: true,
            signatureUrl: true,
          },
        },
        userRoles: { include: { role: { select: { code: true, nameEn: true, nameBn: true } } } },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  /** Dynamic staff/admin role dropdown ordered by school hierarchy / priority */
  async listStaffRoleOptions() {
    const priorityOrder = [
      'PRINCIPAL',
      'VERSION_COORDINATOR',
      'SHIFT_IN_CHARGE',
      'OFFICE_CLERK',
      'EXAM_CONTROLLER',
      'ACCOUNTANT',
      'HR_OFFICER',
      'CLASS_TEACHER',
      'SUBJECT_TEACHER',
      'GATE_SUPPORT_STAFF',
    ];
    const rankOf = (code: string) => {
      const idx = priorityOrder.indexOf(code);
      return idx === -1 ? priorityOrder.length : idx;
    };

    const roles = await this.prisma.role.findMany({
      where: {
        isActive: true,
        code: { notIn: ['SUPER_ADMIN', 'PARENT', 'STUDENT'] },
      },
      select: {
        code: true,
        nameEn: true,
        nameBn: true,
        isSystem: true,
      },
      orderBy: [{ nameEn: 'asc' }],
    });

    return roles.sort((a, b) => {
      const diff = rankOf(a.code) - rankOf(b.code);
      return diff !== 0 ? diff : a.nameEn.localeCompare(b.nameEn);
    });
  }

  async createStaff(
    body: {
      fullName: string;
      email?: string;
      phone?: string;
      password: string;
      roleCode: string;
    },
    actorUserId: string,
  ) {
    if (body.roleCode === 'SUPER_ADMIN') {
      throw new ForbiddenException('Cannot assign SUPER_ADMIN from HR screen');
    }
    const { campus } = await this.getCampusAndYear();
    const email = body.email?.trim().toLowerCase() || null;
    const phone = body.phone?.trim() || null;
    if (!email && !phone) throw new BadRequestException('Email or phone is required');

    if (email) {
      const ex = await this.prisma.user.findUnique({ where: { email } });
      if (ex) throw new ConflictException('Email already registered');
    }
    if (phone) {
      const ex = await this.prisma.user.findUnique({ where: { phone } });
      if (ex) throw new ConflictException('Phone already registered');
    }

    const role = await this.prisma.role.findUnique({ where: { code: body.roleCode } });
    if (!role) throw new NotFoundException(`Role ${body.roleCode} not found`);

    const passwordHash = await bcrypt.hash(body.password, 10);
    const created = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          campusId: campus.id,
          accountType: 'STAFF',
          fullName: body.fullName.trim(),
          email,
          phone,
          passwordHash,
        },
      });
      await tx.userRole.create({
        data: { userId: user.id, roleId: role.id, isDefault: true, assignedBy: actorUserId },
      });
      return user;
    });

    await this.audit.log({
      actorUserId,
      action: 'STAFF_CREATED',
      targetType: 'User',
      targetId: created.id,
      afterJson: { fullName: created.fullName, roleCode: body.roleCode },
    });

    return { id: created.id, fullName: created.fullName, email, phone, roleCode: body.roleCode };
  }
}
