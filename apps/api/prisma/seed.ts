import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { DEFAULT_CLASS_LEVELS, PERMISSIONS, ROLE_CODES, SCHOOL_DEFAULTS } from '@ais/shared';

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
    defaultDashboard: '/portal/academics',
    description: 'Manages assigned version (Bangla or English).',
  },
  {
    code: ROLE_CODES.SHIFT_IN_CHARGE,
    nameEn: 'Shift In-Charge',
    nameBn: 'শিফট ইন-চার্জ',
    defaultDashboard: '/portal/academics',
    description: 'Monitors routine and attendance of assigned shift.',
  },
  {
    code: ROLE_CODES.OFFICE_CLERK,
    nameEn: 'Admin / Admission Officer',
    nameBn: 'অফিস ও ভর্তি কর্মকর্তা',
    defaultDashboard: '/portal/students',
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

  const grpStudents = await upsertMenu({
    code: 'GRP_STUDENTS',
    labelEn: 'Students & Safety',
    labelBn: 'শিক্ষার্থী ও নিরাপত্তা',
    icon: 'GraduationCap',
    sortOrder: 10,
    requiredPermission: PERMISSIONS.STUDENTS_PROFILE_VIEW,
  });
  await upsertMenu({
    code: 'SUB_LINK_QUEUE',
    parentId: grpStudents.id,
    labelEn: 'Parent Verification Queue',
    labelBn: 'অভিভাবক ভেরিফিকেশন কিউ',
    route: '/portal/admin/parent-requests',
    icon: 'UserCheck',
    sortOrder: 11,
    requiredPermission: PERMISSIONS.PARENTS_LINK_REQUEST_VIEW,
  });

  const grpSecurity = await upsertMenu({
    code: 'GRP_SECURITY',
    labelEn: 'RBAC & Security',
    labelBn: 'রোল ও নিরাপত্তা',
    icon: 'Lock',
    sortOrder: 90,
    requiredPermission: PERMISSIONS.RBAC_ROLE_VIEW,
  });
  await upsertMenu({
    code: 'SUB_ROLES',
    parentId: grpSecurity.id,
    labelEn: 'Roles & Permissions',
    labelBn: 'রোল ও পারমিশন ম্যাট্রিক্স',
    route: '/portal/admin/roles',
    icon: 'KeyRound',
    sortOrder: 91,
    requiredPermission: PERMISSIONS.RBAC_ROLE_VIEW,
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

  console.log('Seed complete!');
  console.log('  Super Admin : admin@ais.edu.bd   / 01700000001 | Pass: Admin@1234');
  console.log('  Teacher     : teacher@ais.edu.bd / 01722000001 | Pass: Teacher@1234');
  console.log('  Demo Parent : parent@ais.edu.bd  / 01711000001 | Pass: Parent@1234');
  console.log('  Demo Student: AIS-2027-BV-301                  | PIN : 1234');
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
