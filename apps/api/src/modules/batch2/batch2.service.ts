import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { HolidayType, InquiryStatus, LeaveStatus, LeaveType, PaymentMethod, RubricLevel, SchoolDay } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { ScopeService } from '../rbac/scope.service';
import { SchoolErpService } from '../school-erp/school-erp.service';
import {
  CACHE_TTL_7_DAYS_MS,
  MemoryCacheService,
} from '../../common/cache/memory-cache.service';
import type { RequestUser } from '../../common/decorators/current-user.decorator';

@Injectable()
export class Batch2Service {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly scope: ScopeService,
    private readonly erp: SchoolErpService,
    private readonly cache: MemoryCacheService,
  ) {}

  private async getCampusAndYear() {
    return this.cache.getOrSet('erp:campus-year', CACHE_TTL_7_DAYS_MS, async () => {
      const campus = await this.prisma.campus.findFirst({ where: { isDefault: true } });
      if (!campus) throw new NotFoundException('Default campus missing');
      const year =
        (await this.prisma.academicYear.findFirst({ where: { campusId: campus.id, isCurrent: true } })) ??
        (await this.prisma.academicYear.findFirst({ where: { campusId: campus.id }, orderBy: { year: 'desc' } }));
      if (!year) throw new NotFoundException('Academic year missing');
      return { campus, year };
    });
  }

  // ============================================================
  // 1. ONLINE ADMISSION FORM → INQUIRY CRM
  // ============================================================
  async submitPublicInquiry(body: {
    studentNameEn: string;
    studentNameBn?: string;
    gender: 'MALE' | 'FEMALE' | 'OTHER';
    dateOfBirth: string;
    versionCode: 'BANGLA' | 'ENGLISH';
    classLevelId: string;
    guardianName: string;
    guardianPhone: string;
    guardianEmail?: string;
    address?: string;
    note?: string;
  }) {
    const dob = new Date(`${body.dateOfBirth}T00:00:00.000Z`);
    if (Number.isNaN(dob.getTime()) || dob > new Date()) {
      throw new BadRequestException('Student Date of Birth cannot be in the future.');
    }
    const { campus } = await this.getCampusAndYear();
    const row = await this.prisma.admissionInquiry.create({
      data: {
        campusId: campus.id,
        classLevelId: body.classLevelId,
        studentNameEn: body.studentNameEn.trim(),
        studentNameBn: body.studentNameBn?.trim() || null,
        gender: body.gender,
        dateOfBirth: new Date(`${body.dateOfBirth}T00:00:00.000Z`),
        versionCode: body.versionCode,
        guardianName: body.guardianName.trim(),
        guardianPhone: body.guardianPhone.trim(),
        guardianEmail: body.guardianEmail?.trim().toLowerCase() || null,
        address: body.address?.trim() || null,
        note: body.note?.trim() || null,
        status: 'NEW',
      },
      include: { classLevel: { select: { nameEn: true, nameBn: true } } },
    });
    return {
      id: row.id,
      status: row.status,
      studentNameEn: row.studentNameEn,
      classLevel: row.classLevel,
      message: 'Your admission application has been received! Our office will contact you shortly.',
    };
  }

  async listInquiries(status?: InquiryStatus) {
    const { campus } = await this.getCampusAndYear();
    return this.prisma.admissionInquiry.findMany({
      where: { campusId: campus.id, ...(status ? { status } : {}) },
      include: { classLevel: true },
      orderBy: [{ createdAt: 'desc' }],
    });
  }

  async updateInquiryStatus(id: string, status: InquiryStatus, officeNote?: string) {
    return this.prisma.admissionInquiry.update({
      where: { id },
      data: { status, ...(officeNote !== undefined ? { officeNote: officeNote.trim() || null } : {}) },
    });
  }

  async updateInquiry(
    id: string,
    body: {
      studentNameEn: string;
      studentNameBn?: string;
      gender: 'MALE' | 'FEMALE' | 'OTHER';
      dateOfBirth: string;
      versionCode: 'BANGLA' | 'ENGLISH';
      classLevelId: string;
      guardianName: string;
      guardianPhone: string;
      guardianEmail?: string;
      address?: string;
      note?: string;
      officeNote?: string;
      status: InquiryStatus;
    },
    actorUserId: string,
  ) {
    const existing = await this.prisma.admissionInquiry.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Inquiry not found');
    if (existing.status === 'ENROLLED') {
      throw new BadRequestException('Cannot edit an already enrolled inquiry');
    }
    const dob = new Date(`${body.dateOfBirth}T00:00:00.000Z`);
    if (Number.isNaN(dob.getTime()) || dob > new Date()) {
      throw new BadRequestException('Student Date of Birth cannot be in the future.');
    }

    const updated = await this.prisma.admissionInquiry.update({
      where: { id },
      data: {
        studentNameEn: body.studentNameEn.trim(),
        studentNameBn: body.studentNameBn?.trim() || null,
        gender: body.gender,
        dateOfBirth: new Date(`${body.dateOfBirth}T00:00:00.000Z`),
        versionCode: body.versionCode,
        classLevelId: body.classLevelId,
        guardianName: body.guardianName.trim(),
        guardianPhone: body.guardianPhone.trim(),
        guardianEmail: body.guardianEmail?.trim().toLowerCase() || null,
        address: body.address?.trim() || null,
        note: body.note?.trim() || null,
        officeNote: body.officeNote?.trim() || null,
        status: body.status,
      },
      include: { classLevel: true },
    });

    await this.audit.log({
      actorUserId,
      action: 'INQUIRY_UPDATED',
      targetType: 'AdmissionInquiry',
      targetId: id,
      afterJson: {
        studentNameEn: updated.studentNameEn,
        status: updated.status,
        classLevelId: updated.classLevelId,
      },
    });

    return updated;
  }

  async convertInquiryToStudent(
    inquiryId: string,
    body: { sectionId: string; rollNumber?: number; brn?: string },
    actorUserId: string,
  ) {
    const inq = await this.prisma.admissionInquiry.findUnique({ where: { id: inquiryId } });
    if (!inq) throw new NotFoundException('Inquiry not found');
    if (inq.status === 'ENROLLED') throw new BadRequestException('Inquiry is already enrolled');

    const admitted = await this.erp.admitStudent(
      {
        nameEn: inq.studentNameEn,
        nameBn: inq.studentNameBn || inq.studentNameEn,
        gender: inq.gender,
        dateOfBirth: inq.dateOfBirth.toISOString().slice(0, 10),
        brn: body.brn,
        presentAddress: inq.address ?? undefined,
        sectionId: body.sectionId,
        rollNumber: body.rollNumber,
        guardianName: inq.guardianName,
        guardianPhone: inq.guardianPhone,
      },
      actorUserId,
    );

    await this.prisma.admissionInquiry.update({
      where: { id: inquiryId },
      data: { status: 'ENROLLED', convertedStudentId: admitted.student.id },
    });

    await this.audit.log({
      actorUserId,
      action: 'INQUIRY_CONVERTED_TO_STUDENT',
      targetType: 'AdmissionInquiry',
      targetId: inquiryId,
      afterJson: { studentCode: admitted.student.studentCode },
    });

    return admitted;
  }

  // ============================================================
  // 2. PUBLIC RESULT LOOKUP (Privacy-safe: Student ID + Exam + DOB)
  // ============================================================
  async getPublicPublishedExams() {
    const { campus } = await this.getCampusAndYear();
    return this.prisma.exam.findMany({
      where: { campusId: campus.id, isPublished: true },
      select: { id: true, nameEn: true, nameBn: true, termCode: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async lookupPublicResult(studentCode: string, examId: string, dobStr: string) {
    const code = studentCode.trim().toUpperCase();
    const student = await this.prisma.student.findUnique({
      where: { studentCode: code },
      include: {
        enrollments: {
          take: 1,
          orderBy: { enrolledAt: 'desc' },
          include: { classLevel: true, section: true, version: true },
        },
      },
    });
    if (!student || student.dateOfBirth.toISOString().slice(0, 10) !== dobStr) {
      throw new NotFoundException('No matching published result found for those details');
    }

    const exam = await this.prisma.exam.findFirst({ where: { id: examId, isPublished: true } });
    if (!exam) throw new NotFoundException('Published exam not found');

    const [marks, rubric] = await Promise.all([
      this.prisma.examMark.findMany({
        where: { examId, studentId: student.id },
        include: { subject: true },
        orderBy: { subject: { code: 'asc' } },
      }),
      this.prisma.kgRubricEntry.findUnique({
        where: { examId_studentId: { examId, studentId: student.id } },
      }),
    ]);

    if (marks.length === 0 && !rubric) {
      throw new NotFoundException('Result not yet entered for this student in selected exam');
    }

    const failed = marks.some((m) => m.grade === 'F');
    const averageGpa =
      marks.length === 0 || failed
        ? 0
        : Number((marks.reduce((acc, m) => acc + Number(m.gpa), 0) / marks.length).toFixed(2));
    const totalObtained = marks.reduce((acc, m) => acc + Number(m.totalMarks), 0);
    const totalFull = marks.reduce((acc, m) => acc + Number(m.fullMarks), 0);
    const enr = student.enrollments[0];

    return {
      student: {
        studentCode: student.studentCode,
        nameEn: student.nameEn,
        nameBn: student.nameBn,
        classNameEn: enr?.classLevel.nameEn ?? '',
        classNameBn: enr?.classLevel.nameBn ?? '',
        sectionName: enr?.section.name ?? '',
        versionCode: enr?.version.code ?? '',
        rollNumber: enr?.rollNumber ?? null,
      },
      exam: { id: exam.id, nameEn: exam.nameEn, nameBn: exam.nameBn },
      marks: marks.map((m) => ({
        subjectNameEn: m.subject.nameEn,
        subjectNameBn: m.subject.nameBn,
        writtenMarks: Number(m.writtenMarks),
        oralMarks: Number(m.oralMarks),
        ctMarks: Number(m.ctMarks),
        totalMarks: Number(m.totalMarks),
        fullMarks: Number(m.fullMarks),
        grade: m.grade,
        gpa: Number(m.gpa),
      })),
      summary: { totalObtained, totalFull, averageGpa, status: failed ? 'FAILED' : 'PASSED' },
      rubric,
    };
  }

  // ============================================================
  // 3. ACADEMIC HOLIDAY CALENDAR (Fri–Sat + BD Holidays)
  // ============================================================
  async listHolidays() {
    const { campus } = await this.getCampusAndYear();
    return this.prisma.academicHoliday.findMany({
      where: { campusId: campus.id },
      orderBy: { startDate: 'asc' },
    });
  }

  private async assertUniqueHoliday(
    campusId: string,
    titleEn: string,
    startDate: string,
    endDate: string,
    excludeId?: string,
  ) {
    const rows = await this.prisma.academicHoliday.findMany({
      where: {
        campusId,
        startDate: new Date(`${startDate}T00:00:00.000Z`),
        endDate: new Date(`${endDate}T00:00:00.000Z`),
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { titleEn: true },
    });
    const dup = rows.find((r) => r.titleEn.trim().toLowerCase() === titleEn.trim().toLowerCase());
    if (dup) {
      throw new ConflictException(
        `Holiday "${titleEn.trim()}" already exists for ${startDate} to ${endDate}.`,
      );
    }
  }

  async createHoliday(body: {
    titleEn: string;
    titleBn: string;
    holidayType: HolidayType;
    startDate: string;
    endDate: string;
    note?: string;
  }) {
    if (body.endDate < body.startDate) {
      throw new BadRequestException('Holiday end date cannot be before start date.');
    }
    const { campus } = await this.getCampusAndYear();
    await this.assertUniqueHoliday(campus.id, body.titleEn, body.startDate, body.endDate);
    return this.prisma.academicHoliday.create({
      data: {
        campusId: campus.id,
        titleEn: body.titleEn.trim(),
        titleBn: body.titleBn.trim(),
        holidayType: body.holidayType,
        startDate: new Date(`${body.startDate}T00:00:00.000Z`),
        endDate: new Date(`${body.endDate}T00:00:00.000Z`),
        note: body.note?.trim() || null,
      },
    });
  }

  async updateHoliday(
    id: string,
    body: {
      titleEn: string;
      titleBn: string;
      holidayType: HolidayType;
      startDate: string;
      endDate: string;
      note?: string;
    },
  ) {
    const existing = await this.prisma.academicHoliday.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Holiday not found.');
    if (body.endDate < body.startDate) {
      throw new BadRequestException('Holiday end date cannot be before start date.');
    }
    await this.assertUniqueHoliday(existing.campusId, body.titleEn, body.startDate, body.endDate, id);
    return this.prisma.academicHoliday.update({
      where: { id },
      data: {
        titleEn: body.titleEn.trim(),
        titleBn: body.titleBn.trim(),
        holidayType: body.holidayType,
        startDate: new Date(`${body.startDate}T00:00:00.000Z`),
        endDate: new Date(`${body.endDate}T00:00:00.000Z`),
        note: body.note?.trim() || null,
      },
    });
  }

  async deleteHoliday(id: string) {
    const existing = await this.prisma.academicHoliday.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Holiday not found.');
    await this.prisma.academicHoliday.delete({ where: { id } });
    return { ok: true };
  }

  // ============================================================
  // 4. CLASS ROUTINE / TIMETABLE (Teacher Double-Booking Guard!)
  // ============================================================
  async listRoutine(user: RequestUser, sectionId?: string) {
    if (sectionId) {
      await this.scope.assertSectionAccess(user, sectionId);
    }
    const allowedSections = await this.scope.getAllowedSectionIds(user);
    if (!sectionId && allowedSections !== null && allowedSections.length === 0) return [];

    return this.prisma.classRoutineSlot.findMany({
      where: sectionId
        ? { sectionId }
        : allowedSections !== null
          ? { sectionId: { in: allowedSections } }
          : undefined,
      include: {
        section: { include: { classLevel: true, version: true } },
        subject: true,
        teacher: { select: { id: true, fullName: true } },
      },
      orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
    });
  }

  private async assertNoRoutineConflicts(
    body: {
      sectionId: string;
      teacherUserId: string;
      dayOfWeek: SchoolDay;
      startTime: string;
      endTime: string;
      roomNumber?: string;
    },
    excludeId?: string,
  ) {
    if (body.endTime <= body.startTime) {
      throw new BadRequestException('End time must be after start time.');
    }
    const notSelf = excludeId ? { id: { not: excludeId } } : {};

    // 1. Check teacher double-booking conflict!
    const teacherConflicts = await this.prisma.classRoutineSlot.findMany({
      where: { teacherUserId: body.teacherUserId, dayOfWeek: body.dayOfWeek, ...notSelf },
      include: { section: { include: { classLevel: true } } },
    });
    const clash = teacherConflicts.find(
      (s) => body.startTime < s.endTime && body.endTime > s.startTime,
    );
    if (clash) {
      throw new ConflictException(
        `Teacher already scheduled in ${clash.section.classLevel.nameEn} (${clash.section.name}) from ${clash.startTime} to ${clash.endTime}.`,
      );
    }

    // 2. Check section double-booking conflict!
    const sectionSlots = await this.prisma.classRoutineSlot.findMany({
      where: { sectionId: body.sectionId, dayOfWeek: body.dayOfWeek, ...notSelf },
      include: { subject: true },
    });
    const secClash = sectionSlots.find(
      (s) => body.startTime < s.endTime && body.endTime > s.startTime,
    );
    if (secClash) {
      throw new ConflictException(
        `This section already has ${secClash.subject.nameEn} scheduled from ${secClash.startTime} to ${secClash.endTime} on ${body.dayOfWeek}.`,
      );
    }

    // 3. Check room double-booking conflict!
    const roomClean = body.roomNumber?.trim() || null;
    if (roomClean) {
      const sameDaySlots = await this.prisma.classRoutineSlot.findMany({
        where: { dayOfWeek: body.dayOfWeek, roomNumber: { not: null }, ...notSelf },
        include: { section: { include: { classLevel: true } } },
      });
      const roomClash = sameDaySlots.find(
        (s) =>
          s.roomNumber?.trim().toLowerCase() === roomClean.toLowerCase() &&
          body.startTime < s.endTime &&
          body.endTime > s.startTime,
      );
      if (roomClash) {
        throw new ConflictException(
          `Room "${roomClean}" is already booked for ${roomClash.section.classLevel.nameEn} (${roomClash.section.name}) from ${roomClash.startTime} to ${roomClash.endTime} on ${body.dayOfWeek}.`,
        );
      }
    }
  }

  async createRoutineSlot(body: {
    sectionId: string;
    subjectId: string;
    teacherUserId: string;
    dayOfWeek: SchoolDay;
    startTime: string;
    endTime: string;
    roomNumber?: string;
  }) {
    await this.assertNoRoutineConflicts(body);
    return this.prisma.classRoutineSlot.create({
      data: {
        sectionId: body.sectionId,
        subjectId: body.subjectId,
        teacherUserId: body.teacherUserId,
        dayOfWeek: body.dayOfWeek,
        startTime: body.startTime,
        endTime: body.endTime,
        roomNumber: body.roomNumber?.trim() || null,
      },
      include: { subject: true, teacher: { select: { id: true, fullName: true } } },
    });
  }

  async updateRoutineSlot(
    id: string,
    body: {
      sectionId: string;
      subjectId: string;
      teacherUserId: string;
      dayOfWeek: SchoolDay;
      startTime: string;
      endTime: string;
      roomNumber?: string;
    },
  ) {
    const existing = await this.prisma.classRoutineSlot.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Routine slot not found.');
    await this.assertNoRoutineConflicts(body, id);
    return this.prisma.classRoutineSlot.update({
      where: { id },
      data: {
        sectionId: body.sectionId,
        subjectId: body.subjectId,
        teacherUserId: body.teacherUserId,
        dayOfWeek: body.dayOfWeek,
        startTime: body.startTime,
        endTime: body.endTime,
        roomNumber: body.roomNumber?.trim() || null,
      },
      include: { subject: true, teacher: { select: { id: true, fullName: true } } },
    });
  }

  async deleteRoutineSlot(id: string) {
    const existing = await this.prisma.classRoutineSlot.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Routine slot not found.');
    await this.prisma.classRoutineSlot.delete({ where: { id } });
    return { ok: true };
  }

  // ============================================================
  // 5. PLAY–KG DESCRIPTIVE RUBRIC GRADING
  // ============================================================
  async getKgRubrics(user: RequestUser, examId: string, sectionId: string) {
    await this.scope.assertSectionAccess(user, sectionId);
    const enrollments = await this.prisma.studentEnrollment.findMany({
      where: { sectionId, status: 'ACTIVE', student: { deletedAt: null } },
      include: { student: { select: { id: true, studentCode: true, nameEn: true, nameBn: true } } },
      orderBy: [{ rollNumber: 'asc' }, { student: { nameEn: 'asc' } }],
    });
    const existing = await this.prisma.kgRubricEntry.findMany({ where: { examId, sectionId } });
    const byStudent = new Map(existing.map((r) => [r.studentId, r]));

    return enrollments.map((e) => {
      const r = byStudent.get(e.studentId);
      return {
        studentId: e.studentId,
        studentCode: e.student.studentCode,
        nameEn: e.student.nameEn,
        nameBn: e.student.nameBn,
        handwriting: r?.handwriting ?? 'GOOD',
        rhymes: r?.rhymes ?? 'GOOD',
        speaking: r?.speaking ?? 'GOOD',
        manners: r?.manners ?? 'VERY_GOOD',
        hygiene: r?.hygiene ?? 'VERY_GOOD',
        art: r?.art ?? 'GOOD',
        participation: r?.participation ?? 'VERY_GOOD',
        teacherNote: r?.teacherNote ?? '',
      };
    });
  }

  async saveKgRubricsBulk(
    user: RequestUser,
    body: {
      examId: string;
      sectionId: string;
      items: Array<{
        studentId: string;
        handwriting: RubricLevel;
        rhymes: RubricLevel;
        speaking: RubricLevel;
        manners: RubricLevel;
        hygiene: RubricLevel;
        art: RubricLevel;
        participation: RubricLevel;
        teacherNote?: string;
      }>;
    },
  ) {
    await this.scope.assertSectionAccess(user, body.sectionId);
    await this.prisma.$transaction(
      body.items.map((it) =>
        this.prisma.kgRubricEntry.upsert({
          where: { examId_studentId: { examId: body.examId, studentId: it.studentId } },
          update: {
            handwriting: it.handwriting,
            rhymes: it.rhymes,
            speaking: it.speaking,
            manners: it.manners,
            hygiene: it.hygiene,
            art: it.art,
            participation: it.participation,
            teacherNote: it.teacherNote || null,
          },
          create: {
            examId: body.examId,
            sectionId: body.sectionId,
            studentId: it.studentId,
            handwriting: it.handwriting,
            rhymes: it.rhymes,
            speaking: it.speaking,
            manners: it.manners,
            hygiene: it.hygiene,
            art: it.art,
            participation: it.participation,
            teacherNote: it.teacherNote || null,
          },
        }),
      ),
    );
    return { saved: body.items.length };
  }

  // ============================================================
  // 6. ANNUAL STUDENT PROMOTION WIZARD
  // ============================================================
  async promoteStudentsBulk(
    body: {
      targetYearId: string;
      targetSectionId: string;
      action: 'PROMOTED' | 'REPEATED';
      studentIds: string[];
      startRollNumber: number;
    },
    actorUserId: string,
  ) {
    const targetSection = await this.prisma.section.findUnique({
      where: { id: body.targetSectionId },
      include: { classLevel: true },
    });
    if (!targetSection) throw new NotFoundException('Target section not found');

    const alreadyInTarget = await this.prisma.studentEnrollment.count({
      where: {
        sectionId: targetSection.id,
        academicYearId: body.targetYearId,
        status: 'ACTIVE',
        studentId: { notIn: body.studentIds },
        student: { deletedAt: null },
      },
    });
    if (alreadyInTarget + body.studentIds.length > targetSection.capacity) {
      throw new ConflictException(
        `Cannot promote ${body.studentIds.length} student(s): target section ${targetSection.classLevel.nameEn} - ${targetSection.name} has only ${Math.max(0, targetSection.capacity - alreadyInTarget)} seat(s) left (capacity ${targetSection.capacity}).`,
      );
    }

    let roll = body.startRollNumber;
    let processed = 0;

    await this.prisma.$transaction(async (tx) => {
      for (const studentId of body.studentIds) {
        // Mark current active enrollment as PROMOTED/REPEATED (history preserved!)
        await tx.studentEnrollment.updateMany({
          where: { studentId, status: 'ACTIVE', academicYearId: { not: body.targetYearId } },
          data: { status: body.action },
        });

        await tx.studentEnrollment.upsert({
          where: { studentId_academicYearId: { studentId, academicYearId: body.targetYearId } },
          update: {
            versionId: targetSection.versionId,
            shiftId: targetSection.shiftId,
            classLevelId: targetSection.classLevelId,
            sectionId: targetSection.id,
            rollNumber: roll,
            status: 'ACTIVE',
          },
          create: {
            studentId,
            academicYearId: body.targetYearId,
            versionId: targetSection.versionId,
            shiftId: targetSection.shiftId,
            classLevelId: targetSection.classLevelId,
            sectionId: targetSection.id,
            rollNumber: roll,
            status: 'ACTIVE',
          },
        });
        roll++;
        processed++;
      }
    });

    await this.audit.log({
      actorUserId,
      action: `STUDENTS_BULK_${body.action}`,
      targetType: 'Section',
      targetId: body.targetSectionId,
      afterJson: { count: processed, targetYearId: body.targetYearId },
    });

    await Promise.all([
      this.cache.delByPrefix('erp:academics:'),
      this.cache.del('rbac:scope-options'),
    ]);

    return { processed, action: body.action };
  }

  // ============================================================
  // 7. HR LEAVE REQUESTS & MONTHLY PAYROLL (with Eid Bonus!)
  // ============================================================
  async listLeaves(staffUserId?: string) {
    return this.prisma.staffLeaveRequest.findMany({
      where: staffUserId ? { staffUserId } : undefined,
      include: {
        staff: { select: { id: true, fullName: true, phone: true } },
        reviewedBy: { select: { fullName: true } },
      },
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
    });
  }

  async createLeave(
    staffUserId: string,
    body: { leaveType: LeaveType; startDate: string; endDate: string; reason: string },
  ) {
    if (body.endDate < body.startDate) {
      throw new BadRequestException('Leave end date cannot be before start date.');
    }
    const start = new Date(`${body.startDate}T00:00:00.000Z`);
    const end = new Date(`${body.endDate}T00:00:00.000Z`);
    const overlap = await this.prisma.staffLeaveRequest.findFirst({
      where: {
        staffUserId,
        status: { in: ['PENDING', 'APPROVED'] },
        startDate: { lte: end },
        endDate: { gte: start },
      },
    });
    if (overlap) {
      throw new ConflictException(
        `You already have a ${overlap.status} leave request overlapping ${overlap.startDate.toISOString().slice(0, 10)} to ${overlap.endDate.toISOString().slice(0, 10)}.`,
      );
    }
    return this.prisma.staffLeaveRequest.create({
      data: {
        staffUserId,
        leaveType: body.leaveType,
        startDate: start,
        endDate: end,
        reason: body.reason.trim(),
      },
    });
  }

  async reviewLeave(id: string, status: LeaveStatus, reviewNote: string | undefined, reviewerId: string) {
    const existing = await this.prisma.staffLeaveRequest.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Leave request not found');
    if (existing.status !== 'PENDING') {
      throw new BadRequestException(`This leave request has already been ${existing.status}.`);
    }
    return this.prisma.staffLeaveRequest.update({
      where: { id },
      data: {
        status,
        reviewNote: reviewNote?.trim() || null,
        reviewedById: reviewerId,
        reviewedAt: new Date(),
      },
    });
  }

  async listPayrollStaffOptions() {
    const { campus } = await this.getCampusAndYear();
    return this.prisma.user.findMany({
      where: { campusId: campus.id, accountType: 'STAFF', deletedAt: null },
      select: { id: true, fullName: true },
      orderBy: { fullName: 'asc' },
    });
  }

  async listPayroll() {
    const { campus } = await this.getCampusAndYear();
    const rows = await this.prisma.payrollRecord.findMany({
      where: { campusId: campus.id },
      include: { staff: { select: { id: true, fullName: true, phone: true } } },
      orderBy: [{ monthPeriod: 'desc' }, { createdAt: 'desc' }],
    });
    return rows.map((r) => ({
      ...r,
      basicSalary: Number(r.basicSalary),
      allowance: Number(r.allowance),
      festivalBonus: Number(r.festivalBonus),
      deduction: Number(r.deduction),
      netPay: Number(r.netPay),
    }));
  }

  async createPayroll(body: {
    staffUserId: string;
    monthPeriod: string;
    basicSalary: number;
    allowance: number;
    festivalBonus: number;
    deduction: number;
    note?: string;
  }) {
    const { campus } = await this.getCampusAndYear();
    const basic = Number(body.basicSalary);
    const allowance = Number(body.allowance);
    const bonus = Number(body.festivalBonus);
    const deduction = Number(body.deduction);
    if (basic < 0 || allowance < 0 || bonus < 0 || deduction < 0) {
      throw new BadRequestException('Salary, allowance, bonus, and deduction cannot be negative.');
    }
    const existing = await this.prisma.payrollRecord.findUnique({
      where: { staffUserId_monthPeriod: { staffUserId: body.staffUserId, monthPeriod: body.monthPeriod } },
      include: { staff: { select: { fullName: true } } },
    });
    if (existing) {
      throw new ConflictException(
        `Payroll for ${existing.staff.fullName} in ${body.monthPeriod} already exists (status: ${existing.status}).`,
      );
    }
    const netPay = basic + allowance + bonus - deduction;
    if (netPay < 0) throw new BadRequestException('Net pay cannot be negative.');

    const row = await this.prisma.payrollRecord.create({
      data: {
        campusId: campus.id,
        staffUserId: body.staffUserId,
        monthPeriod: body.monthPeriod,
        basicSalary: body.basicSalary,
        allowance: body.allowance,
        festivalBonus: body.festivalBonus,
        deduction: body.deduction,
        netPay,
        note: body.note?.trim() || null,
      },
    });
    return { ...row, netPay: Number(row.netPay) };
  }

  async payPayroll(id: string, method: PaymentMethod, actorUserId: string) {
    const result = await this.prisma.$transaction(async (tx) => {
      const pr = await tx.payrollRecord.findUnique({
        where: { id },
        include: { staff: { select: { fullName: true } } },
      });
      if (!pr) throw new NotFoundException('Payroll record not found');
      if (pr.status === 'PAID') throw new BadRequestException('Salary already paid');

      const updated = await tx.payrollRecord.update({
        where: { id },
        data: { status: 'PAID', paidMethod: method, paidAt: new Date() },
      });

      await tx.cashbookEntry.create({
        data: {
          campusId: pr.campusId,
          type: 'EXPENSE',
          category: 'Staff Salary',
          title: `Salary (${pr.monthPeriod}) — ${pr.staff.fullName}`,
          amount: pr.netPay,
          method,
          entryDate: new Date(),
          note: Number(pr.festivalBonus) > 0 ? `Includes Eid/Festival Bonus: ৳${pr.festivalBonus}` : null,
          recordedById: actorUserId,
        },
      });

      return updated;
    });

    await this.audit.log({
      actorUserId,
      action: 'PAYROLL_PAID',
      targetType: 'PayrollRecord',
      targetId: id,
      afterJson: { netPay: Number(result.netPay), method },
    });

    return { ...result, netPay: Number(result.netPay) };
  }

  // Printable Document Data (Scope-checked FIRST to prevent ID enumeration!)
  async getStudentDocumentData(user: RequestUser, studentId: string) {
    await this.scope.assertStudentAccess(user, studentId);
    const [campus, student, reports] = await Promise.all([
      this.prisma.campus.findFirst({ where: { isDefault: true } }),
      this.prisma.student.findUnique({
        where: { id: studentId },
        include: {
          enrollments: {
            take: 1,
            orderBy: { enrolledAt: 'desc' },
            include: { classLevel: true, section: true, version: true, shift: true, academicYear: true },
          },
          guardians: { include: { guardian: true } },
          authorizedPickups: { where: { isActive: true } },
        },
      }),
      this.prisma.examMark.findMany({
        where: { studentId, exam: { isPublished: true } },
        include: { exam: true, subject: true },
        orderBy: [{ exam: { createdAt: 'desc' } }, { subject: { code: 'asc' } }],
      }),
    ]);
    if (!student) throw new NotFoundException('Student not found');
    const enr = student.enrollments[0];
    const [principalUser, classTeacherAssign] = await Promise.all([
      this.prisma.user.findFirst({
        where: {
          isActive: true,
          deletedAt: null,
          userRoles: { some: { role: { code: 'PRINCIPAL' } } },
        },
        select: { fullName: true, staffProfile: { select: { signatureUrl: true, designation: true } } },
      }),
      enr
        ? this.prisma.teacherAssignment.findFirst({
            where: { sectionId: enr.sectionId, isClassTeacher: true },
            select: { teacher: { select: { fullName: true, staffProfile: { select: { signatureUrl: true } } } } },
          })
        : Promise.resolve(null),
    ]);
    return {
      campus,
      student,
      signatures: {
        principal: principalUser
          ? {
              name: principalUser.fullName,
              designation: principalUser.staffProfile?.designation ?? 'Principal',
              signatureUrl: principalUser.staffProfile?.signatureUrl ?? null,
            }
          : null,
        classTeacher: classTeacherAssign
          ? {
              name: classTeacherAssign.teacher.fullName,
              signatureUrl: classTeacherAssign.teacher.staffProfile?.signatureUrl ?? null,
            }
          : null,
      },
      marks: reports.map((m) => ({
        examNameEn: m.exam.nameEn,
        examNameBn: m.exam.nameBn,
        subjectNameEn: m.subject.nameEn,
        subjectNameBn: m.subject.nameBn,
        writtenMarks: Number(m.writtenMarks),
        oralMarks: Number(m.oralMarks),
        ctMarks: Number(m.ctMarks),
        totalMarks: Number(m.totalMarks),
        fullMarks: Number(m.fullMarks),
        grade: m.grade,
        gpa: Number(m.gpa),
      })),
    };
  }
}
