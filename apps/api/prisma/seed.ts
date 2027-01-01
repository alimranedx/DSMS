import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { DEFAULT_CLASS_LEVELS, PERMISSIONS, ROLE_CODES, SCHOOL_DEFAULTS } from '@ais/shared';
import { seedRichBangladeshDemo } from './seed-demo-bd';

const prisma = new PrismaClient();

const ROLE_DEFINITIONS = [
  {
    code: ROLE_CODES.SUPER_ADMIN,
    nameEn: 'Super Admin / Owner',
    nameBn: 'সুপার অ্যাডমিন / মালিক',
    defaultDashboard: '/portal/admin',
    description: 'Full control over school system, RBAC, finance, and audit logs.',
  },
  {
    code: ROLE_CODES.PRINCIPAL,
    nameEn: 'Principal / Head Teacher',
    nameBn: 'অধ্যক্ষ / প্রধান শিক্ষক',
    defaultDashboard: '/portal/admin',
    description: 'Academic oversight, exam publishing, leave/waiver/TC approvals.',
  },
  {
    code: ROLE_CODES.VERSION_COORDINATOR,
    nameEn: 'Version Coordinator',
    nameBn: 'ভার্সন কো-অর্ডিনেটর',
    defaultDashboard: '/portal/admin/academics',
    description: 'Manages assigned version (Bangla or English).',
  },
  {
    code: ROLE_CODES.SHIFT_IN_CHARGE,
    nameEn: 'Shift In-Charge',
    nameBn: 'শিফট ইন-চার্জ',
    defaultDashboard: '/portal/admin/academics',
    description: 'Monitors routine and attendance of assigned shift.',
  },
  {
    code: ROLE_CODES.OFFICE_CLERK,
    nameEn: 'Admin / Admission Officer',
    nameBn: 'অফিস ও ভর্তি কর্মকর্তা',
    defaultDashboard: '/portal/admin/students',
    description: 'Admissions, student profiles, parent link approvals, ID cards.',
  },
  {
    code: ROLE_CODES.EXAM_CONTROLLER,
    nameEn: 'Exam Controller',
    nameBn: 'পরীক্ষা নিয়ন্ত্রক',
    defaultDashboard: '/portal/exams',
    description: 'Exam setup, seat plan, admit cards, marks verification, tabulation.',
  },
  {
    code: ROLE_CODES.ACCOUNTANT,
    nameEn: 'Accountant / Cashier',
    nameBn: 'হিসাবরক্ষক / ক্যাশিয়ার',
    defaultDashboard: '/portal/fees',
    description: 'Fee structures, billing, cash/MFS collection, receipts, cashbook.',
  },
  {
    code: ROLE_CODES.HR_OFFICER,
    nameEn: 'HR & Payroll Officer',
    nameBn: 'এইচআর ও পেরোল কর্মকর্তা',
    defaultDashboard: '/portal/hr',
    description: 'Staff records, attendance, leave, salary and festival bonus drafts.',
  },
  {
    code: ROLE_CODES.CLASS_TEACHER,
    nameEn: 'Class Teacher',
    nameBn: 'শ্রেণি শিক্ষক',
    defaultDashboard: '/portal/teacher',
    description: 'Daily attendance, diary, remarks for assigned class/section.',
  },
  {
    code: ROLE_CODES.SUBJECT_TEACHER,
    nameEn: 'Subject Teacher',
    nameBn: 'বিষয় শিক্ষক',
    defaultDashboard: '/portal/teacher',
    description: 'Homework, study materials, and marks entry for assigned subjects.',
  },
  {
    code: ROLE_CODES.GATE_SUPPORT_STAFF,
    nameEn: 'Gate / Support Staff',
    nameBn: 'গেট / সাপোর্ট স্টাফ',
    defaultDashboard: '/portal/gate',
    description: 'Read-only authorized pickup QR verification.',
  },
  {
    code: ROLE_CODES.PARENT,
    nameEn: 'Parent / Guardian',
    nameBn: 'অভিভাবক',
    defaultDashboard: '/portal/parent',
    description: 'Access to verified children and student portal controls.',
  },
  {
    code: ROLE_CODES.STUDENT,
    nameEn: 'Student',
    nameBn: 'শিক্ষার্থী',
    defaultDashboard: '/portal/student',
    description: 'Age-appropriate, parent-controlled learning corner (Play–Class 5).',
  },
];

const ALL_PERM_CODES = Object.values(PERMISSIONS);

const ROLE_PERMISSION_MAP: Record<string, string[]> = {
  [ROLE_CODES.SUPER_ADMIN]: ALL_PERM_CODES,
  [ROLE_CODES.PRINCIPAL]: [
    PERMISSIONS.DASHBOARD_EXECUTIVE_VIEW,
    PERMISSIONS.ACADEMIC_STRUCTURE_VIEW,
    PERMISSIONS.ACADEMIC_STRUCTURE_MANAGE,
    PERMISSIONS.ACADEMIC_ROUTINE_VIEW,
    PERMISSIONS.ACADEMIC_ROUTINE_MANAGE,
    PERMISSIONS.STUDENTS_PROFILE_VIEW,
    PERMISSIONS.STUDENTS_PROFILE_CREATE,
    PERMISSIONS.STUDENTS_PROFILE_EDIT,
    PERMISSIONS.STUDENTS_PROFILE_EXPORT,
    PERMISSIONS.STUDENTS_DOC_PRINT,
    PERMISSIONS.STUDENTS_PICKUP_VIEW,
    PERMISSIONS.STUDENTS_PICKUP_MANAGE,
    PERMISSIONS.PARENTS_CLAIM_CODE_GENERATE,
    PERMISSIONS.PARENTS_LINK_REQUEST_VIEW,
    PERMISSIONS.PARENTS_LINK_REQUEST_APPROVE,
    PERMISSIONS.STUDENT_PORTAL_CONTROL_OVERRIDE,
    PERMISSIONS.ATTENDANCE_STUDENT_VIEW,
    PERMISSIONS.ATTENDANCE_STUDENT_EDIT_PAST,
    PERMISSIONS.DIARY_HOMEWORK_VIEW,
    PERMISSIONS.DIARY_MATERIALS_VIEW,
    PERMISSIONS.EXAMS_SETUP_VIEW,
    PERMISSIONS.EXAMS_SETUP_MANAGE,
    PERMISSIONS.EXAMS_RESULT_VIEW,
    PERMISSIONS.EXAMS_RESULT_PUBLISH,
    PERMISSIONS.EXAMS_PROMOTION_RUN,
    PERMISSIONS.FEES_INVOICE_VIEW,
    PERMISSIONS.FEES_WAIVER_APPROVE,
    PERMISSIONS.FEES_PAYMENT_VOID,
    PERMISSIONS.ACCOUNTS_LEDGER_VIEW,
    PERMISSIONS.HR_STAFF_VIEW,
    PERMISSIONS.HR_LEAVE_APPROVE,
    PERMISSIONS.HR_PAYROLL_APPROVE,
    PERMISSIONS.COMMS_NOTICE_VIEW,
    PERMISSIONS.COMMS_NOTICE_MANAGE,
    PERMISSIONS.COMMS_GALLERY_VIEW,
    PERMISSIONS.COMMS_GALLERY_MANAGE,
    PERMISSIONS.COMMS_LEAVE_APPROVE,
    PERMISSIONS.CMS_WEBSITE_MANAGE,
    PERMISSIONS.CMS_INQUIRY_MANAGE,
    PERMISSIONS.CMS_ADMISSION_VIEW,
    PERMISSIONS.CMS_ADMISSION_MANAGE,
    PERMISSIONS.AUDIT_LOG_VIEW,
  ],
  [ROLE_CODES.VERSION_COORDINATOR]: [
    PERMISSIONS.DASHBOARD_ACADEMIC_VIEW,
    PERMISSIONS.ACADEMIC_STRUCTURE_VIEW,
    PERMISSIONS.ACADEMIC_ROUTINE_VIEW,
    PERMISSIONS.ACADEMIC_ROUTINE_MANAGE,
    PERMISSIONS.STUDENTS_PROFILE_VIEW,
    PERMISSIONS.STUDENTS_PICKUP_VIEW,
    PERMISSIONS.PARENTS_LINK_REQUEST_VIEW,
    PERMISSIONS.ATTENDANCE_STUDENT_VIEW,
    PERMISSIONS.DIARY_HOMEWORK_VIEW,
    PERMISSIONS.DIARY_MATERIALS_VIEW,
    PERMISSIONS.DIARY_MATERIALS_MANAGE,
    PERMISSIONS.EXAMS_SETUP_VIEW,
    PERMISSIONS.EXAMS_RESULT_VIEW,
    PERMISSIONS.COMMS_NOTICE_VIEW,
    PERMISSIONS.COMMS_NOTICE_MANAGE,
    PERMISSIONS.COMMS_GALLERY_VIEW,
    PERMISSIONS.HR_SELF_VIEW,
  ],
  [ROLE_CODES.SHIFT_IN_CHARGE]: [
    PERMISSIONS.DASHBOARD_ACADEMIC_VIEW,
    PERMISSIONS.ACADEMIC_STRUCTURE_VIEW,
    PERMISSIONS.ACADEMIC_ROUTINE_VIEW,
    PERMISSIONS.STUDENTS_PROFILE_VIEW,
    PERMISSIONS.ATTENDANCE_STUDENT_VIEW,
    PERMISSIONS.COMMS_NOTICE_VIEW,
    PERMISSIONS.HR_SELF_VIEW,
  ],
  [ROLE_CODES.OFFICE_CLERK]: [
    PERMISSIONS.DASHBOARD_ACADEMIC_VIEW,
    PERMISSIONS.ACADEMIC_STRUCTURE_VIEW,
    PERMISSIONS.ACADEMIC_ROUTINE_VIEW,
    PERMISSIONS.ACADEMIC_ROUTINE_MANAGE,
    PERMISSIONS.STUDENTS_PROFILE_VIEW,
    PERMISSIONS.STUDENTS_PROFILE_CREATE,
    PERMISSIONS.STUDENTS_PROFILE_EDIT,
    PERMISSIONS.STUDENTS_DOC_PRINT,
    PERMISSIONS.STUDENTS_PICKUP_VIEW,
    PERMISSIONS.STUDENTS_PICKUP_MANAGE,
    PERMISSIONS.PARENTS_CLAIM_CODE_GENERATE,
    PERMISSIONS.PARENTS_LINK_REQUEST_VIEW,
    PERMISSIONS.PARENTS_LINK_REQUEST_APPROVE,
    PERMISSIONS.COMMS_NOTICE_VIEW,
    PERMISSIONS.CMS_INQUIRY_MANAGE,
    PERMISSIONS.CMS_ADMISSION_VIEW,
    PERMISSIONS.CMS_ADMISSION_MANAGE,
    PERMISSIONS.HR_SELF_VIEW,
  ],
  [ROLE_CODES.EXAM_CONTROLLER]: [
    PERMISSIONS.DASHBOARD_ACADEMIC_VIEW,
    PERMISSIONS.ACADEMIC_STRUCTURE_VIEW,
    PERMISSIONS.STUDENTS_PROFILE_VIEW,
    PERMISSIONS.EXAMS_SETUP_VIEW,
    PERMISSIONS.EXAMS_SETUP_MANAGE,
    PERMISSIONS.EXAMS_MARKS_ENTER,
    PERMISSIONS.EXAMS_RESULT_VIEW,
    PERMISSIONS.COMMS_NOTICE_VIEW,
    PERMISSIONS.HR_SELF_VIEW,
  ],
  [ROLE_CODES.ACCOUNTANT]: [
    PERMISSIONS.DASHBOARD_FINANCE_VIEW,
    PERMISSIONS.STUDENTS_PROFILE_VIEW,
    PERMISSIONS.FEES_STRUCTURE_MANAGE,
    PERMISSIONS.FEES_INVOICE_VIEW,
    PERMISSIONS.FEES_INVOICE_GENERATE,
    PERMISSIONS.FEES_PAYMENT_COLLECT,
    PERMISSIONS.FEES_WAIVER_REQUEST,
    PERMISSIONS.ACCOUNTS_LEDGER_VIEW,
    PERMISSIONS.ACCOUNTS_LEDGER_MANAGE,
    PERMISSIONS.HR_PAYROLL_PREPARE,
    PERMISSIONS.COMMS_NOTICE_VIEW,
    PERMISSIONS.HR_SELF_VIEW,
  ],
  [ROLE_CODES.HR_OFFICER]: [
    PERMISSIONS.DASHBOARD_ACADEMIC_VIEW,
    PERMISSIONS.HR_STAFF_VIEW,
    PERMISSIONS.HR_STAFF_MANAGE,
    PERMISSIONS.HR_PAYROLL_PREPARE,
    PERMISSIONS.COMMS_NOTICE_VIEW,
    PERMISSIONS.HR_SELF_VIEW,
  ],
  [ROLE_CODES.CLASS_TEACHER]: [
    PERMISSIONS.DASHBOARD_TEACHER_VIEW,
    PERMISSIONS.ACADEMIC_ROUTINE_VIEW,
    PERMISSIONS.STUDENTS_PROFILE_VIEW,
    PERMISSIONS.STUDENTS_PICKUP_VIEW,
    PERMISSIONS.ATTENDANCE_STUDENT_MARK,
    PERMISSIONS.ATTENDANCE_STUDENT_VIEW,
    PERMISSIONS.ATTENDANCE_CARE_LOG_MANAGE,
    PERMISSIONS.DIARY_HOMEWORK_VIEW,
    PERMISSIONS.DIARY_HOMEWORK_MANAGE,
    PERMISSIONS.DIARY_MATERIALS_VIEW,
    PERMISSIONS.DIARY_MATERIALS_MANAGE,
    PERMISSIONS.EXAMS_SETUP_VIEW,
    PERMISSIONS.EXAMS_MARKS_ENTER,
    PERMISSIONS.EXAMS_RESULT_VIEW,
    PERMISSIONS.COMMS_NOTICE_VIEW,
    PERMISSIONS.COMMS_GALLERY_VIEW,
    PERMISSIONS.COMMS_LEAVE_APPROVE,
    PERMISSIONS.HR_SELF_VIEW,
  ],
  [ROLE_CODES.SUBJECT_TEACHER]: [
    PERMISSIONS.DASHBOARD_TEACHER_VIEW,
    PERMISSIONS.ACADEMIC_ROUTINE_VIEW,
    PERMISSIONS.STUDENTS_PROFILE_VIEW,
    PERMISSIONS.DIARY_HOMEWORK_VIEW,
    PERMISSIONS.DIARY_HOMEWORK_MANAGE,
    PERMISSIONS.DIARY_MATERIALS_VIEW,
    PERMISSIONS.DIARY_MATERIALS_MANAGE,
    PERMISSIONS.EXAMS_SETUP_VIEW,
    PERMISSIONS.EXAMS_MARKS_ENTER,
    PERMISSIONS.COMMS_NOTICE_VIEW,
    PERMISSIONS.HR_SELF_VIEW,
  ],
  [ROLE_CODES.GATE_SUPPORT_STAFF]: [
    PERMISSIONS.DASHBOARD_GATE_VIEW,
    PERMISSIONS.STUDENTS_PICKUP_VERIFY,
    PERMISSIONS.COMMS_NOTICE_VIEW,
    PERMISSIONS.HR_SELF_VIEW,
  ],
  [ROLE_CODES.PARENT]: [
    PERMISSIONS.DASHBOARD_PARENT_VIEW,
    PERMISSIONS.ACADEMIC_ROUTINE_VIEW,
    PERMISSIONS.STUDENTS_PROFILE_VIEW,
    PERMISSIONS.STUDENTS_PICKUP_VIEW,
    PERMISSIONS.STUDENT_PORTAL_CONTROL_MANAGE,
    PERMISSIONS.ATTENDANCE_STUDENT_VIEW,
    PERMISSIONS.DIARY_HOMEWORK_VIEW,
    PERMISSIONS.DIARY_MATERIALS_VIEW,
    PERMISSIONS.EXAMS_RESULT_VIEW,
    PERMISSIONS.FEES_INVOICE_VIEW,
    PERMISSIONS.COMMS_NOTICE_VIEW,
    PERMISSIONS.COMMS_GALLERY_VIEW,
    PERMISSIONS.COMMS_LEAVE_SUBMIT,
  ],
  [ROLE_CODES.STUDENT]: [
    PERMISSIONS.DASHBOARD_STUDENT_VIEW,
    PERMISSIONS.ACADEMIC_ROUTINE_VIEW,
    PERMISSIONS.DIARY_HOMEWORK_VIEW,
    PERMISSIONS.DIARY_MATERIALS_VIEW,
    PERMISSIONS.ATTENDANCE_STUDENT_VIEW,
    PERMISSIONS.EXAMS_RESULT_VIEW,
    PERMISSIONS.COMMS_NOTICE_VIEW,
    PERMISSIONS.COMMS_GALLERY_VIEW,
  ],
};

async function main() {
  console.log('Seeding Advance International School database...');

  // 1. Default Campus (Fri–Sat weekend)
  const campus = await prisma.campus.upsert({
    where: { code: 'AIS-MAIN' },
    update: {},
    create: {
      code: 'AIS-MAIN',
      nameEn: SCHOOL_DEFAULTS.nameEn,
      nameBn: SCHOOL_DEFAULTS.nameBn,
      addressEn: 'Dhaka, Bangladesh',
      addressBn: 'ঢাকা, বাংলাদেশ',
      phone: '01700000000',
      email: 'info@ais.edu.bd',
      weekendDays: [...SCHOOL_DEFAULTS.weekendDays],
      timezone: SCHOOL_DEFAULTS.timezone,
      isDefault: true,
    },
  });

  // 2. Academic Year 2027
  const academicYear = await prisma.academicYear.upsert({
    where: { campusId_year: { campusId: campus.id, year: 2027 } },
    update: {},
    create: {
      campusId: campus.id,
      year: 2027,
      name: '2027',
      startDate: new Date('2027-01-01T00:00:00.000Z'),
      endDate: new Date('2027-12-31T00:00:00.000Z'),
      isCurrent: true,
    },
  });

  // 3. Versions (Bangla & English)
  const banglaVersion = await prisma.academicVersion.upsert({
    where: { code: 'BANGLA' },
    update: {},
    create: { code: 'BANGLA', nameEn: 'Bangla Version', nameBn: 'বাংলা ভার্সন' },
  });
  const englishVersion = await prisma.academicVersion.upsert({
    where: { code: 'ENGLISH' },
    update: {},
    create: { code: 'ENGLISH', nameEn: 'English Version', nameBn: 'ইংরেজি ভার্সন' },
  });

  // 4. Shifts (Morning & Day)
  const morningShift = await prisma.shift.upsert({
    where: { code: 'MORNING' },
    update: {},
    create: {
      code: 'MORNING',
      nameEn: 'Morning Shift',
      nameBn: 'প্রভাতি শিফট',
      startTime: '08:00',
      endTime: '11:30',
    },
  });
  await prisma.shift.upsert({
    where: { code: 'DAY' },
    update: {},
    create: {
      code: 'DAY',
      nameEn: 'Day Shift',
      nameBn: 'দিবা শিফট',
      startTime: '12:00',
      endTime: '16:00',
    },
  });

  // 5. Class Levels (Play, Nursery, KG, Class 1–5)
  const classRecords: Record<string, string> = {};
  for (const cls of DEFAULT_CLASS_LEVELS) {
    const row = await prisma.classLevel.upsert({
      where: { code: cls.code },
      update: {},
      create: {
        code: cls.code,
        nameEn: cls.nameEn,
        nameBn: cls.nameBn,
        sortOrder: cls.sortOrder,
        isEarlyYears: cls.isEarlyYears,
      },
    });
    classRecords[cls.code] = row.id;
  }

  // Starter sections
  const playEvSection = await prisma.section.upsert({
    where: {
      campusId_versionId_shiftId_classLevelId_name: {
        campusId: campus.id,
        versionId: englishVersion.id,
        shiftId: morningShift.id,
        classLevelId: classRecords['PLAY'],
        name: 'Rose',
      },
    },
    update: {},
    create: {
      campusId: campus.id,
      versionId: englishVersion.id,
      shiftId: morningShift.id,
      classLevelId: classRecords['PLAY'],
      name: 'Rose',
      capacity: 25,
      roomNumber: '101',
    },
  });

  const class3BvSection = await prisma.section.upsert({
    where: {
      campusId_versionId_shiftId_classLevelId_name: {
        campusId: campus.id,
        versionId: banglaVersion.id,
        shiftId: morningShift.id,
        classLevelId: classRecords['CLASS_3'],
        name: 'Shapla',
      },
    },
    update: {},
    create: {
      campusId: campus.id,
      versionId: banglaVersion.id,
      shiftId: morningShift.id,
      classLevelId: classRecords['CLASS_3'],
      name: 'Shapla',
      capacity: 35,
      roomNumber: '204',
    },
  });

  // 6. Permissions
  const permIdByCode = new Map<string, string>();
  for (const code of ALL_PERM_CODES) {
    const [module, resource, action] = code.split('.');
    const perm = await prisma.permission.upsert({
      where: { code },
      update: {},
      create: {
        code,
        module,
        resource,
        action,
        description: `${module} - ${resource} (${action})`,
      },
    });
    permIdByCode.set(code, perm.id);
  }

  // 7. Roles & RolePermission mappings
  const roleIdByCode = new Map<string, string>();
  for (const def of ROLE_DEFINITIONS) {
    const role = await prisma.role.upsert({
      where: { code: def.code },
      update: { nameEn: def.nameEn, nameBn: def.nameBn, defaultDashboard: def.defaultDashboard },
      create: { ...def, isSystem: true },
    });
    roleIdByCode.set(def.code, role.id);

    const assigned = ROLE_PERMISSION_MAP[def.code] ?? [];
    for (const permCode of assigned) {
      const permId = permIdByCode.get(permCode);
      if (!permId) continue;
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: role.id, permissionId: permId } },
        update: {},
        create: { roleId: role.id, permissionId: permId },
      });
    }
  }

  // 8. DB-Driven Menu Tree (EN + BN labels)
  const upsertMenu = async (data: {
    code: string;
    parentId?: string | null;
    labelEn: string;
    labelBn: string;
    route?: string | null;
    icon?: string | null;
    sortOrder: number;
    requiredPermission?: string | null;
  }) => {
    return prisma.menu.upsert({
      where: { code: data.code },
      update: {
        parentId: data.parentId ?? null,
        labelEn: data.labelEn,
        labelBn: data.labelBn,
        route: data.route ?? null,
        icon: data.icon ?? null,
        sortOrder: data.sortOrder,
        requiredPermission: data.requiredPermission ?? null,
      },
      create: {
        code: data.code,
        parentId: data.parentId ?? null,
        labelEn: data.labelEn,
        labelBn: data.labelBn,
        route: data.route ?? null,
        icon: data.icon ?? null,
        sortOrder: data.sortOrder,
        requiredPermission: data.requiredPermission ?? null,
      },
    });
  };

  // ============================================================
  // 1. Dashboards (role-specific top-level items)
  // ============================================================
  await upsertMenu({
    code: 'DASH_ADMIN',
    labelEn: 'Executive Dashboard',
    labelBn: 'প্রধান ড্যাশবোর্ড',
    route: '/portal/admin',
    icon: 'LayoutDashboard',
    sortOrder: 1,
    requiredPermission: PERMISSIONS.DASHBOARD_EXECUTIVE_VIEW,
  });

  await upsertMenu({
    code: 'DASH_PARENT',
    labelEn: 'Parent Dashboard',
    labelBn: 'অভিভাবক ড্যাশবোর্ড',
    route: '/portal/parent',
    icon: 'Users',
    sortOrder: 2,
    requiredPermission: PERMISSIONS.DASHBOARD_PARENT_VIEW,
  });

  await upsertMenu({
    code: 'PARENT_CONTROL',
    labelEn: 'Student Portal Control',
    labelBn: 'প্যারেন্ট কন্ট্রোল',
    route: '/portal/parent/controls',
    icon: 'ShieldCheck',
    sortOrder: 3,
    requiredPermission: PERMISSIONS.STUDENT_PORTAL_CONTROL_MANAGE,
  });

  await upsertMenu({
    code: 'DASH_STUDENT',
    labelEn: 'My Learning Corner',
    labelBn: 'আমার পড়াশোনার জগৎ',
    route: '/portal/student',
    icon: 'Sparkles',
    sortOrder: 4,
    requiredPermission: PERMISSIONS.DASHBOARD_STUDENT_VIEW,
  });

  await upsertMenu({
    code: 'DASH_TEACHER',
    labelEn: 'Teacher Dashboard',
    labelBn: 'শিক্ষক ড্যাশবোর্ড',
    route: '/portal/teacher',
    icon: 'BookOpen',
    sortOrder: 5,
    requiredPermission: PERMISSIONS.DASHBOARD_TEACHER_VIEW,
  });

  // Note: Parent module groups use requiredPermission: null so buildMenuTree
  // automatically displays a module iff the user can access >= 1 child inside it.

  // ============================================================
  // 2. Admissions Module
  // ============================================================
  const grpAdmissions = await upsertMenu({
    code: 'GRP_ADMISSIONS',
    labelEn: 'Admissions',
    labelBn: 'ভর্তি ব্যবস্থাপনা',
    icon: 'UserPlus',
    sortOrder: 10,
  });
  await upsertMenu({
    code: 'CMS_ADMISSIONS',
    parentId: grpAdmissions.id,
    labelEn: 'Admissions & Fees CMS',
    labelBn: 'ভর্তি ও ফি পরিচালনা',
    route: '/portal/admin/admissions',
    icon: 'ClipboardList',
    sortOrder: 11,
    requiredPermission: PERMISSIONS.CMS_ADMISSION_VIEW,
  });
  await upsertMenu({
    code: 'B2_INQUIRIES',
    parentId: grpAdmissions.id,
    labelEn: 'Admission Inquiries CRM',
    labelBn: 'ভর্তি আবেদন CRM',
    route: '/portal/admin/inquiries',
    icon: 'UserCheck',
    sortOrder: 12,
    requiredPermission: PERMISSIONS.CMS_INQUIRY_MANAGE,
  });

  // ============================================================
  // 3. Students Module
  // ============================================================
  const grpStudents = await upsertMenu({
    code: 'GRP_STUDENTS',
    labelEn: 'Students',
    labelBn: 'শিক্ষার্থী ব্যবস্থাপনা',
    icon: 'GraduationCap',
    sortOrder: 20,
  });
  await upsertMenu({
    code: 'ERP_STUDENTS',
    parentId: grpStudents.id,
    labelEn: 'Student Directory & Admit',
    labelBn: 'শিক্ষার্থী ও ভর্তি',
    route: '/portal/admin/students',
    icon: 'Users',
    sortOrder: 21,
    requiredPermission: PERMISSIONS.STUDENTS_PROFILE_VIEW,
  });
  await upsertMenu({
    code: 'SUB_LINK_QUEUE',
    parentId: grpStudents.id,
    labelEn: 'Parent Verification Queue',
    labelBn: 'অভিভাবক ভেরিফিকেশন কিউ',
    route: '/portal/admin/parent-requests',
    icon: 'UserCheck',
    sortOrder: 22,
    requiredPermission: PERMISSIONS.PARENTS_LINK_REQUEST_VIEW,
  });
  await upsertMenu({
    code: 'B2_DOCS',
    parentId: grpStudents.id,
    labelEn: 'ID / Admit / TC Print',
    labelBn: 'আইডি / অ্যাডমিট / টিসি',
    route: '/portal/admin/documents',
    icon: 'ClipboardList',
    sortOrder: 23,
    requiredPermission: PERMISSIONS.STUDENTS_PROFILE_VIEW,
  });
  await upsertMenu({
    code: 'B2_PROMOTION',
    parentId: grpStudents.id,
    labelEn: 'Annual Promotion',
    labelBn: 'বার্ষিক প্রমোশন',
    route: '/portal/admin/promotion',
    icon: 'GraduationCap',
    sortOrder: 24,
    requiredPermission: PERMISSIONS.EXAMS_PROMOTION_RUN,
  });

  // ============================================================
  // 4. Academics Module
  // ============================================================
  const grpAcademics = await upsertMenu({
    code: 'GRP_ACADEMICS',
    labelEn: 'Academics',
    labelBn: 'একাডেমিক কার্যক্রম',
    icon: 'BookOpen',
    sortOrder: 30,
  });
  await upsertMenu({
    code: 'ERP_ACADEMICS',
    parentId: grpAcademics.id,
    labelEn: 'Classes, Sections & Subjects',
    labelBn: 'শ্রেণি, সেকশন ও বিষয়',
    route: '/portal/admin/academics',
    icon: 'BookOpen',
    sortOrder: 31,
    requiredPermission: PERMISSIONS.ACADEMIC_STRUCTURE_VIEW,
  });
  await upsertMenu({
    code: 'B2_ROUTINE',
    parentId: grpAcademics.id,
    labelEn: 'Class Routine',
    labelBn: 'ক্লাস রুটিন',
    route: '/portal/routine',
    icon: 'CalendarCheck',
    sortOrder: 32,
    requiredPermission: PERMISSIONS.ACADEMIC_ROUTINE_VIEW,
  });
  await upsertMenu({
    code: 'ERP_ATTENDANCE',
    parentId: grpAcademics.id,
    labelEn: 'Daily Attendance',
    labelBn: 'দৈনিক হাজিরা',
    route: '/portal/attendance',
    icon: 'CalendarCheck',
    sortOrder: 33,
    requiredPermission: PERMISSIONS.ATTENDANCE_STUDENT_MARK,
  });
  await upsertMenu({
    code: 'ERP_DIARY',
    parentId: grpAcademics.id,
    labelEn: 'Digital Diary / Homework',
    labelBn: 'ডিজিটাল ডায়েরি',
    route: '/portal/diary',
    icon: 'NotebookPen',
    sortOrder: 34,
    requiredPermission: PERMISSIONS.DIARY_HOMEWORK_VIEW,
  });

  // ============================================================
  // 5. Examinations & Results Module
  // ============================================================
  const grpExams = await upsertMenu({
    code: 'GRP_EXAMS',
    labelEn: 'Examinations & Results',
    labelBn: 'পরীক্ষা ও ফলাফল',
    icon: 'Award',
    sortOrder: 40,
  });
  await upsertMenu({
    code: 'ERP_EXAMS',
    parentId: grpExams.id,
    labelEn: 'Exams & GPA Results',
    labelBn: 'পরীক্ষা ও রেজাল্ট',
    route: '/portal/exams',
    icon: 'Award',
    sortOrder: 41,
    requiredPermission: PERMISSIONS.EXAMS_SETUP_VIEW,
  });
  await upsertMenu({
    code: 'B2_RUBRICS',
    parentId: grpExams.id,
    labelEn: 'Play–KG Rubrics',
    labelBn: 'প্লে–কেজি রুব্রিক',
    route: '/portal/exams/rubrics',
    icon: 'Sparkles',
    sortOrder: 42,
    requiredPermission: PERMISSIONS.EXAMS_SETUP_VIEW,
  });

  // ============================================================
  // 6. Finance & Accounts Module
  // ============================================================
  const grpFinance = await upsertMenu({
    code: 'GRP_FINANCE',
    labelEn: 'Finance & Accounts',
    labelBn: 'হিসাব ও ফি',
    icon: 'Wallet',
    sortOrder: 50,
  });
  await upsertMenu({
    code: 'ERP_FEES',
    parentId: grpFinance.id,
    labelEn: 'Fees & Receipts',
    labelBn: 'ফি ও মানি রসিদ',
    route: '/portal/fees',
    icon: 'Wallet',
    sortOrder: 51,
    requiredPermission: PERMISSIONS.FEES_INVOICE_VIEW,
  });
  await upsertMenu({
    code: 'ERP_ACCOUNTS',
    parentId: grpFinance.id,
    labelEn: 'Accounts Cashbook',
    labelBn: 'আয়-ব্যয় ক্যাশবুক',
    route: '/portal/accounts',
    icon: 'Landmark',
    sortOrder: 52,
    requiredPermission: PERMISSIONS.ACCOUNTS_LEDGER_VIEW,
  });

  // ============================================================
  // 7. Communication & Calendar Module
  // ============================================================
  const grpComms = await upsertMenu({
    code: 'GRP_COMMS',
    labelEn: 'Notices & Calendar',
    labelBn: 'নোটিশ ও ক্যালেন্ডার',
    icon: 'Bell',
    sortOrder: 60,
  });
  await upsertMenu({
    code: 'ERP_NOTICES',
    parentId: grpComms.id,
    labelEn: 'Notice Board CMS',
    labelBn: 'নোটিশ বোর্ড',
    route: '/portal/notices',
    icon: 'Bell',
    sortOrder: 61,
    requiredPermission: PERMISSIONS.COMMS_NOTICE_MANAGE,
  });
  await upsertMenu({
    code: 'B2_HOLIDAYS',
    parentId: grpComms.id,
    labelEn: 'Holiday Calendar',
    labelBn: 'ছুটির ক্যালেন্ডার',
    route: '/portal/calendar',
    icon: 'CalendarCheck',
    sortOrder: 62,
    requiredPermission: PERMISSIONS.COMMS_NOTICE_VIEW,
  });

  // ============================================================
  // 8. HR & Payroll Module
  // ============================================================
  const grpHr = await upsertMenu({
    code: 'GRP_HR',
    labelEn: 'HR & Payroll',
    labelBn: 'মানবসম্পদ ও বেতন',
    icon: 'UserCog',
    sortOrder: 70,
  });
  await upsertMenu({
    code: 'ERP_HR',
    parentId: grpHr.id,
    labelEn: 'Staff & HR Directory',
    labelBn: 'শিক্ষক ও স্টাফ',
    route: '/portal/hr',
    icon: 'UserCog',
    sortOrder: 71,
    requiredPermission: PERMISSIONS.HR_STAFF_VIEW,
  });
  await upsertMenu({
    code: 'B2_PAYROLL',
    parentId: grpHr.id,
    labelEn: 'Leave & Payroll',
    labelBn: 'ছুটি ও বেতন (ঈদ বোনাস)',
    route: '/portal/hr/payroll',
    icon: 'Wallet',
    sortOrder: 72,
    requiredPermission: PERMISSIONS.HR_PAYROLL_PREPARE,
  });

  // ============================================================
  // 9. Users Module (WHO has an account)
  // ============================================================
  const grpUsers = await upsertMenu({
    code: 'GRP_USERS',
    labelEn: 'Users',
    labelBn: 'ইউজার ব্যবস্থাপনা',
    icon: 'Users',
    sortOrder: 75,
  });
  await upsertMenu({
    code: 'SUB_USERS',
    parentId: grpUsers.id,
    labelEn: 'All Users',
    labelBn: 'সকল ইউজার',
    route: '/portal/admin/users',
    icon: 'Users',
    sortOrder: 76,
    requiredPermission: PERMISSIONS.RBAC_USER_MANAGE,
  });

  // ============================================================
  // 10. Access Control (RBAC) Module (WHAT they can access)
  // ============================================================
  const grpRbac = await upsertMenu({
    code: 'GRP_RBAC',
    labelEn: 'Access Control (RBAC)',
    labelBn: 'রোল ও পারমিশন',
    icon: 'KeyRound',
    sortOrder: 80,
  });
  await upsertMenu({
    code: 'SUB_ROLE_ASSIGN',
    parentId: grpRbac.id,
    labelEn: 'Users & Role Assignment',
    labelBn: 'ইউজার ও রোল অ্যাসাইনমেন্ট',
    route: '/portal/admin/role-assignments',
    icon: 'UserCheck',
    sortOrder: 81,
    requiredPermission: PERMISSIONS.RBAC_USER_MANAGE,
  });
  await upsertMenu({
    code: 'SUB_ROLES',
    parentId: grpRbac.id,
    labelEn: 'Roles & Permissions',
    labelBn: 'রোল ও পারমিশন ম্যাট্রিক্স',
    route: '/portal/admin/roles',
    icon: 'KeyRound',
    sortOrder: 82,
    requiredPermission: PERMISSIONS.RBAC_ROLE_VIEW,
  });

  // ============================================================
  // 11. Security Module (Gate Verification + Audit Logs)
  // ============================================================
  const grpSecurity = await upsertMenu({
    code: 'GRP_SECURITY',
    labelEn: 'Security',
    labelBn: 'নিরাপত্তা ও অডিট',
    icon: 'ShieldCheck',
    sortOrder: 90,
  });
  await upsertMenu({
    code: 'GATE_VERIFY',
    parentId: grpSecurity.id,
    labelEn: 'Gate Pickup Verify',
    labelBn: 'গেট পিকআপ যাচাই',
    route: '/portal/gate',
    icon: 'ShieldCheck',
    sortOrder: 91,
    requiredPermission: PERMISSIONS.STUDENTS_PICKUP_VERIFY,
  });
  await upsertMenu({
    code: 'SUB_AUDIT_LOGS',
    parentId: grpSecurity.id,
    labelEn: 'Audit Logs',
    labelBn: 'অডিট লগ',
    route: '/portal/admin/audit-logs',
    icon: 'ClipboardList',
    sortOrder: 92,
    requiredPermission: PERMISSIONS.AUDIT_LOG_VIEW,
  });

  // 9. Demo Accounts (LOCAL DEV ONLY)
  const adminHash = await bcrypt.hash('Admin@1234', 10);
  const teacherHash = await bcrypt.hash('Teacher@1234', 10);
  const parentHash = await bcrypt.hash('Parent@1234', 10);
  const pinHash = await bcrypt.hash('1234', 10);

  const superAdmin = await prisma.user.upsert({
    where: { email: 'admin@ais.edu.bd' },
    update: {},
    create: {
      campusId: campus.id,
      accountType: 'STAFF',
      fullName: 'AIS Super Admin',
      email: 'admin@ais.edu.bd',
      phone: '01700000001',
      passwordHash: adminHash,
      preferredLocale: 'en',
    },
  });
  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: superAdmin.id, roleId: roleIdByCode.get(ROLE_CODES.SUPER_ADMIN)! } },
    update: {},
    create: {
      userId: superAdmin.id,
      roleId: roleIdByCode.get(ROLE_CODES.SUPER_ADMIN)!,
      isDefault: true,
    },
  });
  await prisma.userScope.createMany({
    data: [
      {
        userId: superAdmin.id,
        roleId: roleIdByCode.get(ROLE_CODES.SUPER_ADMIN)!,
        scopeType: 'ALL',
      },
    ],
    skipDuplicates: true,
  });

  // Demo Class Teacher (Class 3 - Shapla, Bangla Version)
  const teacherUser = await prisma.user.upsert({
    where: { email: 'teacher@ais.edu.bd' },
    update: {},
    create: {
      campusId: campus.id,
      accountType: 'STAFF',
      fullName: 'Ms. Nusrat Jahan',
      email: 'teacher@ais.edu.bd',
      phone: '01722000001',
      passwordHash: teacherHash,
      preferredLocale: 'bn',
    },
  });
  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: teacherUser.id, roleId: roleIdByCode.get(ROLE_CODES.CLASS_TEACHER)! } },
    update: {},
    create: {
      userId: teacherUser.id,
      roleId: roleIdByCode.get(ROLE_CODES.CLASS_TEACHER)!,
      isDefault: true,
    },
  });
  const existingTeacherScope = await prisma.userScope.findFirst({
    where: {
      userId: teacherUser.id,
      roleId: roleIdByCode.get(ROLE_CODES.CLASS_TEACHER)!,
      scopeType: 'ASSIGNED_SECTIONS',
      scopeRefId: class3BvSection.id,
    },
  });
  if (!existingTeacherScope) {
    await prisma.userScope.create({
      data: {
        userId: teacherUser.id,
        roleId: roleIdByCode.get(ROLE_CODES.CLASS_TEACHER)!,
        scopeType: 'ASSIGNED_SECTIONS',
        scopeRefId: class3BvSection.id,
      },
    });
  }
  const existingAssignment = await prisma.teacherAssignment.findFirst({
    where: {
      academicYearId: academicYear.id,
      teacherUserId: teacherUser.id,
      sectionId: class3BvSection.id,
    },
  });
  if (!existingAssignment) {
    await prisma.teacherAssignment.create({
      data: {
        academicYearId: academicYear.id,
        teacherUserId: teacherUser.id,
        sectionId: class3BvSection.id,
        isClassTeacher: true,
      },
    });
  }

  // Demo Parent + 2 children (different versions!)
  const parentUser = await prisma.user.upsert({
    where: { email: 'parent@ais.edu.bd' },
    update: {},
    create: {
      campusId: campus.id,
      accountType: 'PARENT',
      fullName: 'Md. Karim Rahman',
      email: 'parent@ais.edu.bd',
      phone: '01711000001',
      passwordHash: parentHash,
      preferredLocale: 'bn',
    },
  });
  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: parentUser.id, roleId: roleIdByCode.get(ROLE_CODES.PARENT)! } },
    update: {},
    create: { userId: parentUser.id, roleId: roleIdByCode.get(ROLE_CODES.PARENT)!, isDefault: true },
  });

  const guardian = await prisma.guardian.upsert({
    where: { userId: parentUser.id },
    update: {},
    create: {
      userId: parentUser.id,
      fullName: 'Md. Karim Rahman',
      phone: '01711000001',
      email: 'parent@ais.edu.bd',
    },
  });

  const kid1 = await prisma.student.upsert({
    where: { studentCode: 'AIS-2027-EV-001' },
    update: {},
    create: {
      campusId: campus.id,
      studentCode: 'AIS-2027-EV-001',
      nameEn: 'Ayaan Rahman',
      nameBn: 'আয়ান রহমান',
      gender: 'MALE',
      dateOfBirth: new Date('2022-05-12T00:00:00.000Z'),
      brn: '20222612345678901',
      bloodGroup: 'O+',
      religion: 'Islam',
      admissionDate: new Date('2027-01-01T00:00:00.000Z'),
    },
  });
  await prisma.studentEnrollment.upsert({
    where: { studentId_academicYearId: { studentId: kid1.id, academicYearId: academicYear.id } },
    update: {},
    create: {
      studentId: kid1.id,
      academicYearId: academicYear.id,
      versionId: englishVersion.id,
      shiftId: morningShift.id,
      classLevelId: classRecords['PLAY'],
      sectionId: playEvSection.id,
      rollNumber: 1,
    },
  });
  await prisma.studentPortalControl.upsert({
    where: { studentId: kid1.id },
    update: {},
    create: {
      studentId: kid1.id,
      isLoginEnabled: false,
      allowedModulesJson: ['MY_DAY', 'HOMEWORK', 'ATTENDANCE_BADGES'],
      updatedByGuardianId: guardian.id,
    },
  });

  const kid2 = await prisma.student.upsert({
    where: { studentCode: 'AIS-2027-BV-301' },
    update: {},
    create: {
      campusId: campus.id,
      studentCode: 'AIS-2027-BV-301',
      nameEn: 'Tasnim Rahman',
      nameBn: 'তাসনিম রহমান',
      gender: 'FEMALE',
      dateOfBirth: new Date('2018-03-18T00:00:00.000Z'),
      brn: '20182698765432109',
      bloodGroup: 'B+',
      religion: 'Islam',
      admissionDate: new Date('2025-01-01T00:00:00.000Z'),
    },
  });
  await prisma.studentEnrollment.upsert({
    where: { studentId_academicYearId: { studentId: kid2.id, academicYearId: academicYear.id } },
    update: {},
    create: {
      studentId: kid2.id,
      academicYearId: academicYear.id,
      versionId: banglaVersion.id,
      shiftId: morningShift.id,
      classLevelId: classRecords['CLASS_3'],
      sectionId: class3BvSection.id,
      rollNumber: 5,
    },
  });
  await prisma.studentPortalControl.upsert({
    where: { studentId: kid2.id },
    update: {},
    create: {
      studentId: kid2.id,
      isLoginEnabled: true,
      pinHash,
      allowedModulesJson: ['MY_DAY', 'HOMEWORK', 'STUDY_MATERIALS', 'ATTENDANCE_BADGES', 'RESULTS', 'NOTICES'],
      updatedByGuardianId: guardian.id,
    },
  });

  for (const kid of [kid1, kid2]) {
    await prisma.studentGuardian.upsert({
      where: { studentId_guardianId: { studentId: kid.id, guardianId: guardian.id } },
      update: {},
      create: {
        studentId: kid.id,
        guardianId: guardian.id,
        relation: 'FATHER',
        isPrimary: true,
        isAuthorizedPickup: true,
        canViewResults: true,
        canPayFees: true,
        canApplyLeave: true,
        canManageStudentLogin: true,
      },
    });
  }

  // Sample Claim Code for testing instant parent self-registration: AIS-DEMO-2027
  const sampleClaimHash = crypto.createHash('sha256').update('AIS-DEMO-2027').digest('hex');
  await prisma.parentClaimCode.upsert({
    where: { codeHash: sampleClaimHash },
    update: {},
    create: {
      studentId: kid1.id,
      codeHash: sampleClaimHash,
      hint: 'AIS-****-27',
      expiresAt: new Date('2028-01-01T00:00:00.000Z'),
      createdBy: superAdmin.id,
    },
  });

  // Public SEO Notices
  await prisma.notice.upsert({
    where: { slug: 'admission-open-2027' },
    update: {},
    create: {
      campusId: campus.id,
      authorId: superAdmin.id,
      slug: 'admission-open-2027',
      titleEn: 'Admissions Open for Academic Year 2027 (Play to Class 5)',
      titleBn: '২০২৭ শিক্ষাবর্ষে ভর্তি চলছে (প্লে থেকে ৫ম শ্রেণি)',
      bodyEn:
        'Advance International School welcomes applications for both Bangla Version and English Version across Play, Nursery, KG, and Classes 1 to 5.',
      bodyBn:
        'অ্যাডভান্স ইন্টারন্যাশনাল স্কুলে বাংলা ও ইংরেজি উভয় ভার্সনে প্লে, নার্সারি, কেজি এবং ১ম থেকে ৫ম শ্রেণিতে ভর্তি আবেদন চলছে।',
      audience: 'PUBLIC',
      isPinned: true,
      isPublished: true,
      publishedAt: new Date('2026-12-01T00:00:00.000Z'),
    },
  });

  await prisma.notice.upsert({
    where: { slug: 'parent-portal-claim-code-guide-2027' },
    update: {},
    create: {
      campusId: campus.id,
      authorId: superAdmin.id,
      slug: 'parent-portal-claim-code-guide-2027',
      titleEn: 'Activate Your Parent & Kids Portal with Your Claim Code',
      titleBn: 'Claim Code ব্যবহার করে অভিভাবক ও স্টুডেন্ট পোর্টাল চালু করুন',
      bodyEn:
        'New and existing guardians can register securely using their email or Bangladesh phone number along with the one-time Claim Code printed on the admission receipt.',
      bodyBn:
        'ভর্তির রসিদে প্রিন্ট করা One-Time Claim Code এবং ইমেইল অথবা মোবাইল নম্বর ব্যবহার করে অভিভাবকরা নিরাপদে পোর্টাল অ্যাকাউন্ট চালু করতে পারবেন।',
      audience: 'PUBLIC',
      isPinned: false,
      isPublished: true,
      publishedAt: new Date('2026-12-15T00:00:00.000Z'),
    },
  });

  // 10. Dynamic Admissions Fees, Facilities & Info Sections (only seed when empty so admin edits persist!)
  const existingFees = await prisma.admissionFeeItem.count({ where: { campusId: campus.id } });
  if (existingFees === 0) {
    await prisma.admissionFeeItem.createMany({
      data: [
        {
          campusId: campus.id,
          versionCode: 'BANGLA',
          category: 'ADMISSION',
          labelEn: 'Admission Fee (New Student)',
          labelBn: 'ভর্তি ফি (নতুন শিক্ষার্থী)',
          amount: 8000,
          billingCycle: 'ONE_TIME',
          noteEn: 'One-time fee at initial enrollment',
          noteBn: 'নতুন ভর্তির সময় এককালীন প্রদেয়',
          sortOrder: 1,
        },
        {
          campusId: campus.id,
          versionCode: 'ENGLISH',
          category: 'ADMISSION',
          labelEn: 'Admission Fee (New Student)',
          labelBn: 'ভর্তি ফি (নতুন শিক্ষার্থী)',
          amount: 10000,
          billingCycle: 'ONE_TIME',
          noteEn: 'One-time fee at initial enrollment',
          noteBn: 'নতুন ভর্তির সময় এককালীন প্রদেয়',
          sortOrder: 1,
        },
        {
          campusId: campus.id,
          versionCode: 'ALL',
          category: 'SESSION',
          labelEn: 'Annual Session / Re-admission Charge',
          labelBn: 'বার্ষিক সেশন / পুনঃভর্তি চার্জ',
          amount: 4500,
          billingCycle: 'YEARLY',
          noteEn: 'Covers annual development, calendar & activities',
          noteBn: 'বার্ষিক উন্নয়ন, ক্যালেন্ডার ও সহশিক্ষা কার্যক্রম অন্তর্ভুক্ত',
          sortOrder: 2,
        },
        {
          campusId: campus.id,
          versionCode: 'BANGLA',
          category: 'MONTHLY_TUITION',
          labelEn: 'Monthly Tuition Fee',
          labelBn: 'মাসিক বেতন (টিউশন ফি)',
          amount: 2200,
          billingCycle: 'MONTHLY',
          noteEn: 'Bangla Version standard monthly fee (due by 10th)',
          noteBn: 'বাংলা ভার্সনের মাসিক বেতন (প্রতি মাসের ১০ তারিখের মধ্যে)',
          sortOrder: 3,
        },
        {
          campusId: campus.id,
          versionCode: 'ENGLISH',
          category: 'MONTHLY_TUITION',
          labelEn: 'Monthly Tuition Fee',
          labelBn: 'মাসিক বেতন (টিউশন ফি)',
          amount: 3200,
          billingCycle: 'MONTHLY',
          noteEn: 'English Version standard monthly fee (due by 10th)',
          noteBn: 'ইংরেজি ভার্সনের মাসিক বেতন (প্রতি মাসের ১০ তারিখের মধ্যে)',
          sortOrder: 3,
        },
        {
          campusId: campus.id,
          versionCode: 'ALL',
          category: 'BOOKS_STATIONERY',
          labelEn: 'Textbook Set (NCTB + Supplementary)',
          labelBn: 'পাঠ্যবই সেট (এনসিটিবি ও সহায়ক বই)',
          amount: 2400,
          billingCycle: 'YEARLY',
          noteEn: 'Estimated bundle; varies slightly by class',
          noteBn: 'আনুমানিক মূল্য; শ্রেণিভেদে সামান্য পরিবর্তিত হতে পারে',
          sortOrder: 4,
        },
        {
          campusId: campus.id,
          versionCode: 'ALL',
          category: 'BOOKS_STATIONERY',
          labelEn: 'Exercise Notebooks (Khata) & Stationery',
          labelBn: 'খাতা ও স্টেশনারি প্যাকেজ',
          amount: 1200,
          billingCycle: 'YEARLY',
          noteEn: 'School-branded Bangla, English, Math & Drawing notebooks',
          noteBn: 'স্কুল লোগোযুক্ত বাংলা, ইংরেজি, গণিত ও ড্রয়িং খাতা',
          sortOrder: 5,
        },
        {
          campusId: campus.id,
          versionCode: 'ALL',
          category: 'UNIFORM_ID',
          labelEn: 'School Uniform (1 Complete Set)',
          labelBn: 'স্কুল ইউনিফর্ম (১ সেট)',
          amount: 1600,
          billingCycle: 'ONE_TIME',
          noteEn: 'Shirt, pant/skirt, tie & shoulder badge',
          noteBn: 'শার্ট, প্যান্ট/স্কার্ট, টাই ও শোল্ডার ব্যাজ',
          sortOrder: 6,
        },
        {
          campusId: campus.id,
          versionCode: 'ALL',
          category: 'UNIFORM_ID',
          labelEn: 'Student ID Card, Ribbon & School Diary',
          labelBn: 'আইডি কার্ড, রিবন ও স্কুল ডায়েরি',
          amount: 450,
          billingCycle: 'YEARLY',
          noteEn: 'Includes PVC QR ID card + Guardian pickup pass',
          noteBn: 'QR যুক্ত PVC আইডি কার্ড ও অভিভাবক পিকআপ কার্ডসহ',
          sortOrder: 7,
        },
        {
          campusId: campus.id,
          versionCode: 'ALL',
          category: 'EXAM_FEE',
          labelEn: 'Term Examination Fee',
          labelBn: 'সাময়িক পরীক্ষার ফি',
          amount: 600,
          billingCycle: 'PER_TERM',
          noteEn: '3 terms per year (1st Term, Half-Yearly, Final)',
          noteBn: 'বছরে ৩টি পরীক্ষা (১ম সাময়িক, অর্ধ-বার্ষিক, বার্ষিক)',
          sortOrder: 8,
        },
        {
          campusId: campus.id,
          versionCode: 'ALL',
          category: 'OPTIONAL_SERVICE',
          labelEn: 'Annual Class Party & Cultural Celebration',
          labelBn: 'বার্ষিক ক্লাস পার্টি ও সাংস্কৃতিক উৎসব',
          amount: 800,
          billingCycle: 'OPTIONAL',
          noteEn: 'Includes refreshments, gifts & stage activities',
          noteBn: 'খাবার, উপহার ও সাংস্কৃতিক আয়োজন অন্তর্ভুক্ত',
          sortOrder: 9,
        },
        {
          campusId: campus.id,
          versionCode: 'ALL',
          category: 'OPTIONAL_SERVICE',
          labelEn: 'Annual Study Tour / Picnic',
          labelBn: 'বার্ষিক শিক্ষা সফর / পিকনিক',
          amount: 1500,
          billingCycle: 'OPTIONAL',
          noteEn: 'Safe AC transport, meals & guided excursion',
          noteBn: 'নিরাপদ পরিবহন, খাবার ও গাইডেড ভ্রমণসহ',
          sortOrder: 10,
        },
        {
          campusId: campus.id,
          versionCode: 'ALL',
          category: 'OPTIONAL_SERVICE',
          labelEn: 'School Van / Transport Service',
          labelBn: 'স্কুল ভ্যান / পরিবহন সেবা',
          amount: 1500,
          billingCycle: 'MONTHLY',
          noteEn: 'Varies by distance/route within coverage area',
          noteBn: 'দূরত্ব ও রুট অনুযায়ী ভাড়া নির্ধারিত হবে',
          sortOrder: 11,
        },
        {
          campusId: campus.id,
          versionCode: 'ALL',
          category: 'OPTIONAL_SERVICE',
          labelEn: 'After-School Daycare & Guided Study',
          labelBn: 'ডে-কেয়ার ও গাইডেড স্টাডি (ঐচ্ছিক)',
          amount: 2000,
          billingCycle: 'MONTHLY',
          noteEn: 'Caring supervision after morning shift till 3:00 PM',
          noteBn: 'প্রভাতি শিফটের পর দুপুর ৩টা পর্যন্ত যত্নশীল তত্ত্বাবধান',
          sortOrder: 12,
        },
      ],
    });
  }

  const existingFacilities = await prisma.schoolFacility.count({ where: { campusId: campus.id } });
  if (existingFacilities === 0) {
    await prisma.schoolFacility.createMany({
      data: [
        {
          campusId: campus.id,
          category: 'EVENTS',
          icon: 'Bus',
          titleEn: 'Annual Study Tour & Picnic',
          titleBn: 'বার্ষিক শিক্ষা সফর ও পিকনিক',
          descriptionEn: 'Safe, teacher-guided excursions every year to spark curiosity and friendship.',
          descriptionBn: 'শিক্ষকদের তত্ত্বাবধানে নিরাপদ ও আনন্দময় বার্ষিক শিক্ষা সফর।',
          isFeatured: true,
          sortOrder: 1,
        },
        {
          campusId: campus.id,
          category: 'EVENTS',
          icon: 'PartyPopper',
          titleEn: 'Class Parties & Celebrations',
          titleBn: 'ক্লাস পার্টি ও উৎসব উদযাপন',
          descriptionEn: 'Joyful term-end class parties, Pahela Boishakh, Eid & festival mornings.',
          descriptionBn: 'প্রতি টার্মে ক্লাস পার্টি, পহেলা বৈশাখ ও জাতীয় দিবস উদযাপন।',
          isFeatured: true,
          sortOrder: 2,
        },
        {
          campusId: campus.id,
          category: 'SAFETY',
          icon: 'ShieldCheck',
          titleEn: 'CCTV & Authorized Pickup Safety',
          titleBn: 'সিসিটিভি ও নিরাপদ পিকআপ ব্যবস্থা',
          descriptionEn: 'Verified QR guardian pickup passes and monitored campus entry/exit.',
          descriptionBn: 'ভেরিফায়েড অভিভাবক ছাড়া কোনো শিশুকে ছুটি দেওয়া হয় না।',
          isFeatured: true,
          sortOrder: 3,
        },
        {
          campusId: campus.id,
          category: 'ACADEMIC',
          icon: 'MonitorPlay',
          titleEn: 'Bright Multimedia Classrooms',
          titleBn: 'মাল্টিমিডিয়া ও আলোকিত শ্রেণিকক্ষ',
          descriptionEn: 'Clean, airy rooms with visual learning aids for rhymes, phonics & science.',
          descriptionBn: 'ছবি ও ভিডিওর মাধ্যমে সহজ ও আনন্দময় পাঠদানের আধুনিক কক্ষ।',
          isFeatured: true,
          sortOrder: 4,
        },
        {
          campusId: campus.id,
          category: 'CO_CURRICULAR',
          icon: 'Palette',
          titleEn: 'Art, Drawing & Recitation Clubs',
          titleBn: 'আর্ট, ড্রয়িং ও আবৃত্তি ক্লাব',
          descriptionEn: 'Weekly painting, handwriting, storytelling & English speaking sessions.',
          descriptionBn: 'সাপ্তাহিক ছবি আঁকা, হাতের লেখা ও সুন্দর উচ্চারণ চর্চা।',
          sortOrder: 5,
        },
        {
          campusId: campus.id,
          category: 'EVENTS',
          icon: 'Trophy',
          titleEn: 'Annual Sports Day & Prize Giving',
          titleBn: 'বার্ষিক ক্রীড়া প্রতিযোগিতা ও পুরস্কার',
          descriptionEn: 'Fun athletic games, medals & recognition celebrating every child.',
          descriptionBn: 'সব শিশুদের অংশগ্রহণে ক্রীড়া উৎসব, পদক ও পুরস্কার বিতরণ।',
          sortOrder: 6,
        },
        {
          campusId: campus.id,
          category: 'ACADEMIC',
          icon: 'BookOpen',
          titleEn: 'Kids Library & Story Hour',
          titleBn: 'শিশুতোষ লাইব্রেরি ও গল্পের আসর',
          descriptionEn: 'Illustrated Bangla and English storybooks nurturing an early reading habit.',
          descriptionBn: 'বাংলা ও ইংরেজি রঙিন গল্পের বইয়ের মাধ্যমে পড়ার অভ্যাস গঠন।',
          sortOrder: 7,
        },
        {
          campusId: campus.id,
          category: 'CARE',
          icon: 'HeartPulse',
          titleEn: 'First Aid & Health Awareness',
          titleBn: 'প্রাথমিক চিকিৎসা ও স্বাস্থ্য সচেতনতা',
          descriptionEn: 'Dedicated first-aid kit, clean RO drinking water & hygienic washrooms.',
          descriptionBn: 'বিশুদ্ধ পানীয় জল, পরিচ্ছন্ন ওয়াশরুম ও প্রাথমিক চিকিৎসা ব্যবস্থা।',
          sortOrder: 8,
        },
        {
          campusId: campus.id,
          category: 'SAFETY',
          icon: 'Smartphone',
          titleEn: 'Digital Diary & Kids Portal',
          titleBn: 'ডিজিটাল ডায়েরি ও কিডস পোর্টাল',
          descriptionEn: 'Live homework, notices, results & parent-controlled safe student portal.',
          descriptionBn: 'হোমওয়ার্ক, নোটিশ ও অভিভাবক-নিয়ন্ত্রিত নিরাপদ পোর্টাল সুবিধা।',
          sortOrder: 9,
        },
      ],
    });
  }

  const existingInfo = await prisma.admissionInfoSection.count({ where: { campusId: campus.id } });
  if (existingInfo === 0) {
    await prisma.admissionInfoSection.createMany({
      data: [
        {
          campusId: campus.id,
          sectionType: 'DOCUMENT',
          titleEn: 'Required Admission Documents',
          titleBn: 'ভর্তির প্রয়োজনীয় কাগজপত্র',
          bodyEn:
            '• Copy of 17-digit Birth Registration Certificate (BRN)\n• Copy of Father & Mother National ID (NID)\n• 3 passport-size color photos of the student\n• Photos & mobile numbers of authorized pickup person\n• Transfer Certificate (TC) from previous school (for Classes 1–5)',
          bodyBn:
            '• শিক্ষার্থীর ১৭ ডিজিটের জন্ম নিবন্ধন সনদের (BRN) ফটোকপি\n• বাবা ও মায়ের জাতীয় পরিচয়পত্রের (NID) ফটোকপি\n• শিক্ষার্থীর পাসপোর্ট সাইজের ৩ কপি রঙিন ছবি\n• অনুমোদিত অভিভাবকের (Pickup Person) ছবি ও মোবাইল নম্বর\n• পূর্ববর্তী স্কুলের ছাড়পত্র (TC) — ১ম থেকে ৫ম শ্রেণির জন্য',
          sortOrder: 1,
        },
        {
          campusId: campus.id,
          sectionType: 'SCHOLARSHIP_DISCOUNT',
          titleEn: 'Sibling Discount & Fee Waivers',
          titleBn: 'ভাই-বোন ছাড় ও ফি ওয়েভার',
          bodyEn:
            '• 15% monthly tuition discount for the 2nd sibling enrolled at AIS.\n• Merit scholarships available for top term performers (Class 1–5).\n• Staff-child fee waiver applicable per school policy.',
          bodyBn:
            '• একই স্কুলের ২য় সন্তানের মাসিক বেতনে ১৫% ছাড়।\n• ১ম থেকে ৫ম শ্রেণির মেধাবী শিক্ষার্থীদের জন্য বিশেষ বৃত্তি।\n• স্কুলের নীতিমালা অনুযায়ী শিক্ষক/স্টাফ সন্তানের জন্য বিশেষ ওয়েভার।',
          sortOrder: 2,
        },
        {
          campusId: campus.id,
          sectionType: 'NOTE',
          titleEn: 'Payment & Office Schedule Note',
          titleBn: 'ফি পরিশোধ ও অফিস সময়সূচি',
          bodyEn:
            'Monthly tuition fee is due by the 10th of each month. Cash and manual bKash/Nagad payments are accepted at the school office Sunday–Thursday (8:00 AM–4:00 PM). Closed Friday & Saturday. Online payment integration coming soon.',
          bodyBn:
            'প্রতি মাসের ১০ তারিখের মধ্যে মাসিক বেতন পরিশোধ করতে হবে। রবি–বৃহঃ সকাল ৮:০০ থেকে বিকাল ৪:০০ পর্যন্ত অফিসে নগদ অথবা bKash/Nagad-এ ফি জমা দেওয়া যাবে। শুক্র–শনি বন্ধ।',
          sortOrder: 3,
        },
      ],
    });
  }

  // 11. Demo Accountant Account
  const accountantHash = await bcrypt.hash('Account@1234', 10);
  const accountantUser = await prisma.user.upsert({
    where: { email: 'accountant@ais.edu.bd' },
    update: {},
    create: {
      campusId: campus.id,
      accountType: 'STAFF',
      fullName: 'Mr. Rafiqul Islam',
      email: 'accountant@ais.edu.bd',
      phone: '01733000001',
      passwordHash: accountantHash,
      preferredLocale: 'en',
    },
  });
  await prisma.userRole.upsert({
    where: {
      userId_roleId: { userId: accountantUser.id, roleId: roleIdByCode.get(ROLE_CODES.ACCOUNTANT)! },
    },
    update: {},
    create: {
      userId: accountantUser.id,
      roleId: roleIdByCode.get(ROLE_CODES.ACCOUNTANT)!,
      isDefault: true,
    },
  });

  // 12. Sample Subjects
  const subjectDefs = [
    { code: 'BAN', nameEn: 'Bangla', nameBn: 'বাংলা' },
    { code: 'ENG', nameEn: 'English', nameBn: 'ইংরেজি' },
    { code: 'MATH', nameEn: 'Mathematics', nameBn: 'গণিত' },
    { code: 'SCI', nameEn: 'General Science', nameBn: 'প্রাথমিক বিজ্ঞান' },
    { code: 'REL_ISLAM', nameEn: 'Islam & Moral Education', nameBn: 'ইসলাম ও নৈতিক শিক্ষা', religion: 'Islam' },
    { code: 'ART', nameEn: 'Drawing & Art', nameBn: 'চারু ও কারুকলা' },
  ];
  const subjMap: Record<string, string> = {};
  for (const s of subjectDefs) {
    const rec = await prisma.subject.upsert({
      where: { code: s.code },
      update: {},
      create: s,
    });
    subjMap[s.code] = rec.id;
  }

  // 13. Sample Homework (only if empty)
  if ((await prisma.homework.count()) === 0) {
    await prisma.homework.createMany({
      data: [
        {
          sectionId: class3BvSection.id,
          subjectId: subjMap['MATH'],
          authorId: teacherUser.id,
          titleEn: 'Multiplication Table Practice (6 to 9)',
          titleBn: 'নামতা অনুশীলন (৬ থেকে ৯)',
          bodyEn: 'Write tables of 6, 7, 8, and 9 neatly in the math exercise book.',
          bodyBn: 'গণিত খাতায় ৬, ৭, ৮ এবং ৯-এর নামতা সুন্দর করে লিখে আনতে হবে।',
          dueDate: new Date('2027-01-04T00:00:00.000Z'),
        },
        {
          sectionId: playEvSection.id,
          subjectId: subjMap['ENG'],
          authorId: teacherUser.id,
          titleEn: 'Color the Apple & Practice Letter A',
          titleBn: 'আপেল রঙ করো ও A অক্ষর লেখা',
          bodyEn: 'Complete worksheet page 5 with red crayon and read the rhyme aloud.',
          bodyBn: 'ওয়ার্কশিট পৃষ্ঠা ৫ রঙ করে ছড়াটি পড়ে আসতে হবে।',
          dueDate: new Date('2027-01-04T00:00:00.000Z'),
        },
      ],
    });
  }

  // 14. Sample Fee Invoices & Cashbook Entries (only if empty)
  if ((await prisma.feeInvoice.count()) === 0) {
    const inv1 = await prisma.feeInvoice.create({
      data: {
        campusId: campus.id,
        studentId: kid1.id,
        invoiceNo: 'AIS-INV-202701-001',
        title: 'Tuition Fee — January 2027',
        billingPeriod: '2027-01',
        amountDue: 3200,
        amountPaid: 3200,
        status: 'PAID',
        dueDate: new Date('2027-01-10T00:00:00.000Z'),
      },
    });
    await prisma.feePayment.create({
      data: {
        invoiceId: inv1.id,
        receiptNo: 'AIS-RCP-2027-0001',
        amount: 3200,
        method: 'BKASH',
        txReference: 'BK7X92DEMO',
        collectedById: accountantUser.id,
      },
    });
    await prisma.feeInvoice.create({
      data: {
        campusId: campus.id,
        studentId: kid2.id,
        invoiceNo: 'AIS-INV-202701-002',
        title: 'Tuition Fee — January 2027',
        billingPeriod: '2027-01',
        amountDue: 2200,
        discount: 330, // 15% sibling discount!
        amountPaid: 0,
        status: 'UNPAID',
        dueDate: new Date('2027-01-10T00:00:00.000Z'),
        note: '15% sibling discount applied',
      },
    });
  }

  if ((await prisma.cashbookEntry.count()) === 0) {
    await prisma.cashbookEntry.createMany({
      data: [
        {
          campusId: campus.id,
          type: 'INCOME',
          category: 'Student Fees',
          title: 'Tuition Fee — Ayaan Rahman (AIS-RCP-2027-0001)',
          amount: 3200,
          method: 'BKASH',
          entryDate: new Date('2026-12-30T00:00:00.000Z'),
          recordedById: accountantUser.id,
        },
        {
          campusId: campus.id,
          type: 'EXPENSE',
          category: 'Utilities',
          title: 'Classroom Electricity & Internet Bill',
          amount: 4500,
          method: 'BANK',
          entryDate: new Date('2026-12-28T00:00:00.000Z'),
          recordedById: accountantUser.id,
        },
      ],
    });
  }

  // 15. Sample Published Exam & Report Card Marks (BD GPA 5.0)
  if ((await prisma.exam.count()) === 0) {
    const exam = await prisma.exam.create({
      data: {
        campusId: campus.id,
        academicYearId: academicYear.id,
        nameEn: '1st Term Examination 2027',
        nameBn: '১ম সাময়িক পরীক্ষা ২০২৭',
        termCode: 'TERM_1',
        startDate: new Date('2027-04-05T00:00:00.000Z'),
        isPublished: true,
      },
    });
    await prisma.examMark.createMany({
      data: [
        {
          examId: exam.id,
          studentId: kid2.id,
          sectionId: class3BvSection.id,
          subjectId: subjMap['BAN'],
          writtenMarks: 68,
          oralMarks: 10,
          ctMarks: 10,
          totalMarks: 88,
          fullMarks: 100,
          grade: 'A+',
          gpa: 5.0,
        },
        {
          examId: exam.id,
          studentId: kid2.id,
          sectionId: class3BvSection.id,
          subjectId: subjMap['ENG'],
          writtenMarks: 62,
          oralMarks: 9,
          ctMarks: 11,
          totalMarks: 82,
          fullMarks: 100,
          grade: 'A+',
          gpa: 5.0,
        },
        {
          examId: exam.id,
          studentId: kid2.id,
          sectionId: class3BvSection.id,
          subjectId: subjMap['MATH'],
          writtenMarks: 70,
          oralMarks: 8,
          ctMarks: 12,
          totalMarks: 90,
          fullMarks: 100,
          grade: 'A+',
          gpa: 5.0,
        },
      ],
    });
  }

  // 16. Sample Authorized Pickup Pass & Attendance Records
  await prisma.authorizedPickup.upsert({
    where: { qrToken: 'AIS-PICKUP-DEMO-001' },
    update: {},
    create: {
      studentId: kid1.id,
      fullName: 'Md. Karim Rahman',
      relation: 'Father',
      phone: '01711000001',
      qrToken: 'AIS-PICKUP-DEMO-001',
      isActive: true,
    },
  });

  const todayUtc = new Date();
  const attDate = new Date(Date.UTC(todayUtc.getUTCFullYear(), todayUtc.getUTCMonth(), todayUtc.getUTCDate()));
  await prisma.studentAttendance.upsert({
    where: { studentId_date: { studentId: kid2.id, date: attDate } },
    update: {},
    create: {
      studentId: kid2.id,
      sectionId: class3BvSection.id,
      date: attDate,
      status: 'PRESENT',
      markedById: teacherUser.id,
    },
  });
  await prisma.studentAttendance.upsert({
    where: { studentId_date: { studentId: kid1.id, date: attDate } },
    update: {},
    create: {
      studentId: kid1.id,
      sectionId: playEvSection.id,
      date: attDate,
      status: 'PRESENT',
      markedById: teacherUser.id,
    },
  });

  // 17. Batch 2 Seed: Bangladesh Holidays, Routine, Inquiry Lead, KG Rubric, Payroll
  if ((await prisma.academicHoliday.count()) === 0) {
    await prisma.academicHoliday.createMany({
      data: [
        { campusId: campus.id, titleEn: 'Shaheed Day & International Mother Language Day', titleBn: 'শহীদ দিবস ও আন্তর্জাতিক মাতৃভাষা দিবস', holidayType: 'GOVT', startDate: new Date('2027-02-21T00:00:00.000Z'), endDate: new Date('2027-02-21T00:00:00.000Z') },
        { campusId: campus.id, titleEn: 'Eid-ul-Fitr Holidays', titleBn: 'ঈদ-উল-ফিতর ছুটি', holidayType: 'RELIGIOUS', startDate: new Date('2027-03-08T00:00:00.000Z'), endDate: new Date('2027-03-14T00:00:00.000Z') },
        { campusId: campus.id, titleEn: 'Independence & National Day', titleBn: 'স্বাধীনতা ও জাতীয় দিবস', holidayType: 'GOVT', startDate: new Date('2027-03-26T00:00:00.000Z'), endDate: new Date('2027-03-26T00:00:00.000Z') },
        { campusId: campus.id, titleEn: 'Pahela Boishakh (Bengali New Year)', titleBn: 'পহেলা বৈশাখ (বাংলা নববর্ষ)', holidayType: 'EVENT', startDate: new Date('2027-04-14T00:00:00.000Z'), endDate: new Date('2027-04-14T00:00:00.000Z') },
        { campusId: campus.id, titleEn: 'May Day', titleBn: 'মে দিবস', holidayType: 'GOVT', startDate: new Date('2027-05-01T00:00:00.000Z'), endDate: new Date('2027-05-01T00:00:00.000Z') },
        { campusId: campus.id, titleEn: 'Eid-ul-Adha Holidays', titleBn: 'ঈদ-উল-আযহা ছুটি', holidayType: 'RELIGIOUS', startDate: new Date('2027-05-15T00:00:00.000Z'), endDate: new Date('2027-05-22T00:00:00.000Z') },
        { campusId: campus.id, titleEn: 'Durga Puja', titleBn: 'দুর্গাপূজা', holidayType: 'RELIGIOUS', startDate: new Date('2027-10-08T00:00:00.000Z'), endDate: new Date('2027-10-10T00:00:00.000Z') },
        { campusId: campus.id, titleEn: 'Victory Day', titleBn: 'বিজয় দিবস', holidayType: 'GOVT', startDate: new Date('2027-12-16T00:00:00.000Z'), endDate: new Date('2027-12-16T00:00:00.000Z') },
      ],
    });
  }

  if ((await prisma.classRoutineSlot.count()) === 0) {
    await prisma.classRoutineSlot.createMany({
      data: [
        { sectionId: class3BvSection.id, subjectId: subjMap['BAN'], teacherUserId: teacherUser.id, dayOfWeek: 'SUN', startTime: '08:00', endTime: '08:40', roomNumber: '204' },
        { sectionId: class3BvSection.id, subjectId: subjMap['ENG'], teacherUserId: teacherUser.id, dayOfWeek: 'SUN', startTime: '08:45', endTime: '09:25', roomNumber: '204' },
        { sectionId: class3BvSection.id, subjectId: subjMap['MATH'], teacherUserId: teacherUser.id, dayOfWeek: 'MON', startTime: '08:00', endTime: '08:40', roomNumber: '204' },
        { sectionId: class3BvSection.id, subjectId: subjMap['SCI'], teacherUserId: teacherUser.id, dayOfWeek: 'TUE', startTime: '08:00', endTime: '08:40', roomNumber: '204' },
        { sectionId: class3BvSection.id, subjectId: subjMap['ART'], teacherUserId: teacherUser.id, dayOfWeek: 'WED', startTime: '09:30', endTime: '10:10', roomNumber: '204' },
      ],
    });
  }

  if ((await prisma.admissionInquiry.count()) === 0) {
    await prisma.admissionInquiry.create({
      data: {
        campusId: campus.id,
        classLevelId: classRecords['CLASS_1'],
        studentNameEn: 'Farhan Chowdhury',
        studentNameBn: 'ফারহান চৌধুরী',
        gender: 'MALE',
        dateOfBirth: new Date('2020-08-10T00:00:00.000Z'),
        versionCode: 'ENGLISH',
        guardianName: 'Salma Chowdhury',
        guardianPhone: '01755000011',
        address: 'Uttara, Dhaka',
        note: 'Interested in Morning Shift + School Van.',
        status: 'NEW',
      },
    });
  }

  const firstExam = await prisma.exam.findFirst();
  if (firstExam && (await prisma.kgRubricEntry.count()) === 0) {
    await prisma.kgRubricEntry.create({
      data: {
        examId: firstExam.id,
        studentId: kid1.id,
        sectionId: playEvSection.id,
        handwriting: 'VERY_GOOD',
        rhymes: 'EXCELLENT',
        speaking: 'VERY_GOOD',
        manners: 'EXCELLENT',
        hygiene: 'EXCELLENT',
        art: 'EXCELLENT',
        participation: 'EXCELLENT',
        teacherNote: 'Cheerful, curious learner who loves rhymes and painting!',
      },
    });
  }

  if ((await prisma.payrollRecord.count()) === 0) {
    await prisma.payrollRecord.create({
      data: {
        campusId: campus.id,
        staffUserId: teacherUser.id,
        monthPeriod: '2027-01',
        basicSalary: 18000,
        allowance: 2000,
        festivalBonus: 0,
        deduction: 0,
        netPay: 20000,
        status: 'DRAFT',
        note: 'January 2027 regular salary draft',
      },
    });
  }

  // 11b. Additional Demo Staff Roles: Principal, Office Clerk, Gate Support
  const extraStaff = [
    { email: 'principal@ais.edu.bd', phone: '01744000001', fullName: 'Dr. Farzana Hossain (Principal)', pass: 'Principal@1234', role: ROLE_CODES.PRINCIPAL },
    { email: 'office@ais.edu.bd', phone: '01755000001', fullName: 'Md. Tanvir Alam (Office)', pass: 'Office@1234', role: ROLE_CODES.OFFICE_CLERK },
    { email: 'gate@ais.edu.bd', phone: '01766000001', fullName: 'Md. Jalal Uddin (Gate)', pass: 'Gate@1234', role: ROLE_CODES.GATE_SUPPORT_STAFF },
  ];
  for (const st of extraStaff) {
    const u = await prisma.user.upsert({
      where: { email: st.email },
      update: {},
      create: {
        campusId: campus.id,
        accountType: 'STAFF',
        fullName: st.fullName,
        email: st.email,
        phone: st.phone,
        passwordHash: await bcrypt.hash(st.pass, 10),
        preferredLocale: 'en',
      },
    });
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: u.id, roleId: roleIdByCode.get(st.role)! } },
      update: {},
      create: { userId: u.id, roleId: roleIdByCode.get(st.role)!, isDefault: true },
    });
  }

  // 18. Rich Client-Demo Bangladeshi School Operations Dataset (idempotent!)
  await seedRichBangladeshDemo(prisma);

  console.log('Seed complete!');
  console.log('  Super Admin : admin@ais.edu.bd      / 01700000001 | Pass: Admin@1234');
  console.log('  Principal   : principal@ais.edu.bd  / 01744000001 | Pass: Principal@1234');
  console.log('  Office Clerk: office@ais.edu.bd     / 01755000001 | Pass: Office@1234');
  console.log('  Teacher     : teacher@ais.edu.bd    / 01722000001 | Pass: Teacher@1234');
  console.log('  Accountant  : accountant@ais.edu.bd / 01733000001 | Pass: Account@1234');
  console.log('  Gate Staff  : gate@ais.edu.bd       / 01766000001 | Pass: Gate@1234');
  console.log('  Demo Parent : parent@ais.edu.bd     / 01711000001 | Pass: Parent@1234');
  console.log('  Demo Student: AIS-2027-BV-301                     | PIN : 1234');
  console.log('  Claim Code  : AIS-DEMO-2027 (links to Ayaan Rahman - Play, EV)');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
