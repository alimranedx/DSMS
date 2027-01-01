import type { AttendanceStatus, Gender, PaymentMethod, PrismaClient, RubricLevel, SchoolDay } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { ROLE_CODES } from '@ais/shared';

function bdGrade(total: number, full = 100): { grade: string; gpa: number } {
  const pct = (total / full) * 100;
  if (pct >= 80) return { grade: 'A+', gpa: 5.0 };
  if (pct >= 70) return { grade: 'A', gpa: 4.0 };
  if (pct >= 60) return { grade: 'A-', gpa: 3.5 };
  if (pct >= 50) return { grade: 'B', gpa: 3.0 };
  if (pct >= 40) return { grade: 'C', gpa: 2.0 };
  if (pct >= 33) return { grade: 'D', gpa: 1.0 };
  return { grade: 'F', gpa: 0.0 };
}

/**
 * Rich, realistic Bangladeshi client-demo dataset for Advance International School.
 * Safe & idempotent: re-running never duplicates records or breaks existing logins.
 * Keeps `teacher@ais.edu.bd` strictly scoped to Class 3 - Shapla (BV) for RBAC QA.
 */
export async function seedRichBangladeshDemo(prisma: PrismaClient) {
  console.log('Seeding rich Bangladesh demo school operations...');

  const campus = await prisma.campus.findFirst({ where: { isDefault: true } });
  if (!campus) throw new Error('Default campus missing');
  const year = await prisma.academicYear.findFirst({ where: { campusId: campus.id, isCurrent: true } });
  if (!year) throw new Error('Current academic year missing');

  const versions = await prisma.academicVersion.findMany();
  const verByCode = new Map(versions.map((v) => [v.code, v.id]));
  const shifts = await prisma.shift.findMany();
  const morningShift = shifts.find((s) => s.code === 'MORNING') ?? shifts[0];
  const dayShift = shifts.find((s) => s.code === 'DAY') ?? shifts[0];
  const classes = await prisma.classLevel.findMany();
  const clsByCode = new Map(classes.map((c) => [c.code, c.id]));
  const roles = await prisma.role.findMany();
  const roleByCode = new Map(roles.map((r) => [r.code, r.id]));

  const superAdmin = await prisma.user.findUniqueOrThrow({ where: { email: 'admin@ais.edu.bd' } });
  const accountant = await prisma.user.findUniqueOrThrow({ where: { email: 'accountant@ais.edu.bd' } });
  const mainTeacher = await prisma.user.findUniqueOrThrow({ where: { email: 'teacher@ais.edu.bd' } });
  const mainParent = await prisma.user.findUniqueOrThrow({ where: { email: 'parent@ais.edu.bd' } });

  // ------------------------------------------------------------------
  // 1. Extra Bangladesh Curriculum Subjects (BGS, ICT)
  // ------------------------------------------------------------------
  const extraSubjects = [
    { code: 'BGS', nameEn: 'Bangladesh & Global Studies', nameBn: 'বাংলাদেশ ও বিশ্বপরিচয়' },
    { code: 'ICT', nameEn: 'ICT & Computer Basics', nameBn: 'তথ্য ও যোগাযোগ প্রযুক্তি' },
  ];
  for (const s of extraSubjects) {
    await prisma.subject.upsert({ where: { code: s.code }, update: {}, create: s });
  }
  const allSubjects = await prisma.subject.findMany();
  const subjByCode = new Map(allSubjects.map((s) => [s.code, s.id]));

  // ------------------------------------------------------------------
  // 2. Multi-Class, Dual-Version Sections (6 total active sections)
  // ------------------------------------------------------------------
  const sectionSpecs = [
    { key: 'PLAY_EV', ver: 'ENGLISH', shiftId: morningShift.id, cls: 'PLAY', name: 'Rose', room: '101', cap: 25 },
    { key: 'NUR_BV', ver: 'BANGLA', shiftId: morningShift.id, cls: 'NURSERY', name: 'Lily', room: '102', cap: 28 },
    { key: 'KG_EV', ver: 'ENGLISH', shiftId: morningShift.id, cls: 'KG', name: 'Tulip', room: '103', cap: 28 },
    { key: 'C1_BV', ver: 'BANGLA', shiftId: morningShift.id, cls: 'CLASS_1', name: 'Padma', room: '201', cap: 35 },
    { key: 'C3_BV', ver: 'BANGLA', shiftId: morningShift.id, cls: 'CLASS_3', name: 'Shapla', room: '204', cap: 35 },
    { key: 'C5_EV', ver: 'ENGLISH', shiftId: dayShift.id, cls: 'CLASS_5', name: 'Meghna', room: '302', cap: 35 },
  ];
  const secIdByKey: Record<string, string> = {};
  for (const sp of sectionSpecs) {
    const versionId = verByCode.get(sp.ver)!;
    const classLevelId = clsByCode.get(sp.cls)!;
    const existing = await prisma.section.findUnique({
      where: {
        campusId_versionId_shiftId_classLevelId_name: {
          campusId: campus.id,
          versionId,
          shiftId: sp.shiftId,
          classLevelId,
          name: sp.name,
        },
      },
    });
    const rec =
      existing ??
      (await prisma.section.create({
        data: {
          campusId: campus.id,
          versionId,
          shiftId: sp.shiftId,
          classLevelId,
          name: sp.name,
          capacity: sp.cap,
          roomNumber: sp.room,
        },
      }));
    secIdByKey[sp.key] = rec.id;
  }

  // ------------------------------------------------------------------
  // 3. Extra Bangladeshi Teachers & Staff (13 total staff accounts)
  // ------------------------------------------------------------------
  const teacherPassHash = await bcrypt.hash('Teacher@1234', 10);
  const staffPassHash = await bcrypt.hash('Staff@1234', 10);
  const parentPassHash = await bcrypt.hash('Parent@1234', 10);
  const studentPinHash = await bcrypt.hash('1234', 10);

  const staffSpecs = [
    { key: 'T_PLAY', email: 'shirin@ais.edu.bd', phone: '01722000002', name: 'Ms. Shirin Akter', role: ROLE_CODES.CLASS_TEACHER, sectionKey: 'PLAY_EV', hash: teacherPassHash, locale: 'en' as const },
    { key: 'T_NUR', email: 'rashid@ais.edu.bd', phone: '01722000003', name: 'Mr. Rashidul Hasan', role: ROLE_CODES.CLASS_TEACHER, sectionKey: 'NUR_BV', hash: teacherPassHash, locale: 'bn' as const },
    { key: 'T_KG', email: 'sumaiya@ais.edu.bd', phone: '01722000004', name: 'Ms. Sumaiya Islam', role: ROLE_CODES.CLASS_TEACHER, sectionKey: 'KG_EV', hash: teacherPassHash, locale: 'en' as const },
    { key: 'T_C1', email: 'imran@ais.edu.bd', phone: '01722000005', name: 'Mr. Imran Kabir', role: ROLE_CODES.CLASS_TEACHER, sectionKey: 'C1_BV', hash: teacherPassHash, locale: 'bn' as const },
    { key: 'T_C5', email: 'mehreen@ais.edu.bd', phone: '01722000006', name: 'Ms. Mehreen Chowdhury', role: ROLE_CODES.CLASS_TEACHER, sectionKey: 'C5_EV', hash: teacherPassHash, locale: 'en' as const },
    { key: 'EXAM', email: 'exam@ais.edu.bd', phone: '01777000001', name: 'Prof. Delwar Hossain', role: ROLE_CODES.EXAM_CONTROLLER, sectionKey: null, hash: staffPassHash, locale: 'en' as const },
    { key: 'HR', email: 'hr@ais.edu.bd', phone: '01788000001', name: 'Ms. Tania Sultana', role: ROLE_CODES.HR_OFFICER, sectionKey: null, hash: staffPassHash, locale: 'bn' as const },
  ];

  const teacherUserByKey: Record<string, string> = { T_C3: mainTeacher.id };
  for (const st of staffSpecs) {
    const u = await prisma.user.upsert({
      where: { email: st.email },
      update: {},
      create: {
        campusId: campus.id,
        accountType: 'STAFF',
        fullName: st.name,
        email: st.email,
        phone: st.phone,
        passwordHash: st.hash,
        preferredLocale: st.locale,
      },
    });
    teacherUserByKey[st.key] = u.id;
    const roleId = roleByCode.get(st.role)!;
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: u.id, roleId } },
      update: {},
      create: { userId: u.id, roleId, isDefault: true },
    });
    if (st.sectionKey) {
      const secId = secIdByKey[st.sectionKey];
      const hasScope = await prisma.userScope.findFirst({
        where: { userId: u.id, roleId, scopeType: 'ASSIGNED_SECTIONS', scopeRefId: secId },
      });
      if (!hasScope) {
        await prisma.userScope.create({
          data: { userId: u.id, roleId, scopeType: 'ASSIGNED_SECTIONS', scopeRefId: secId },
        });
      }
      const hasAssign = await prisma.teacherAssignment.findFirst({
        where: { academicYearId: year.id, teacherUserId: u.id, sectionId: secId },
      });
      if (!hasAssign) {
        await prisma.teacherAssignment.create({
          data: { academicYearId: year.id, teacherUserId: u.id, sectionId: secId, isClassTeacher: true },
        });
      }
    }
  }

  // ------------------------------------------------------------------
  // 4. Bangladeshi Parent Families (7 total)
  // ------------------------------------------------------------------
  const parentSpecs = [
    { key: 'P2', email: 'nargis@ais.edu.bd', phone: '01711000002', name: 'Mrs. Nargis Sultana', relation: 'MOTHER' as const },
    { key: 'P3', email: 'tareq@ais.edu.bd', phone: '01711000003', name: 'Mr. Tareq Mahmud', relation: 'FATHER' as const },
    { key: 'P4', email: 'ashraf@ais.edu.bd', phone: '01711000004', name: 'Md. Ashraf Ali', relation: 'FATHER' as const },
    { key: 'P5', email: 'fatema@ais.edu.bd', phone: '01711000005', name: 'Mrs. Fatema Begum', relation: 'MOTHER' as const },
    { key: 'P6', email: 'mizanur@ais.edu.bd', phone: '01711000006', name: 'Mr. Mizanur Rahman', relation: 'FATHER' as const },
    { key: 'P7', email: 'zahidul@ais.edu.bd', phone: '01711000007', name: 'Mr. Zahidul Islam', relation: 'FATHER' as const },
  ];
  const parentRoleId = roleByCode.get(ROLE_CODES.PARENT)!;
  const mainGuardian = await prisma.guardian.findUniqueOrThrow({ where: { userId: mainParent.id } });
  const guardianByKey: Record<string, { id: string; name: string; phone: string; relation: 'FATHER' | 'MOTHER' }> = {
    P1: { id: mainGuardian.id, name: 'Md. Karim Rahman', phone: '01711000001', relation: 'FATHER' },
  };
  for (const p of parentSpecs) {
    const u = await prisma.user.upsert({
      where: { email: p.email },
      update: {},
      create: {
        campusId: campus.id,
        accountType: 'PARENT',
        fullName: p.name,
        email: p.email,
        phone: p.phone,
        passwordHash: parentPassHash,
        preferredLocale: 'bn',
      },
    });
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: u.id, roleId: parentRoleId } },
      update: {},
      create: { userId: u.id, roleId: parentRoleId, isDefault: true },
    });
    const hasScope = await prisma.userScope.findFirst({
      where: { userId: u.id, roleId: parentRoleId, scopeType: 'LINKED_CHILDREN' },
    });
    if (!hasScope) {
      await prisma.userScope.create({ data: { userId: u.id, roleId: parentRoleId, scopeType: 'LINKED_CHILDREN' } });
    }
    const g = await prisma.guardian.upsert({
      where: { userId: u.id },
      update: {},
      create: { userId: u.id, fullName: p.name, phone: p.phone, email: p.email },
    });
    guardianByKey[p.key] = { id: g.id, name: p.name, phone: p.phone, relation: p.relation };
  }

  // ------------------------------------------------------------------
  // 5. 18 Bangladeshi Students Across 6 Sections (Play to Class 5)
  // ------------------------------------------------------------------
  const newStudents: Array<{
    code: string;
    en: string;
    bn: string;
    gender: Gender;
    dob: string;
    brn: string;
    blood: string;
    religion: string;
    secKey: string;
    roll: number;
    parentKey: string;
    enablePin?: boolean;
    addr: string;
  }> = [
    // Play - Rose (EV) [Ayaan is roll 1]
    { code: 'AIS-2027-EV-002', en: 'Zoya Tabassum', bn: 'জোয়া তাবাসসুম', gender: 'FEMALE', dob: '2022-07-19', brn: '20222611100000002', blood: 'A+', religion: 'Islam', secKey: 'PLAY_EV', roll: 2, parentKey: 'P2', addr: 'Sector 7, Uttara, Dhaka' },
    { code: 'AIS-2027-EV-003', en: 'Rafid Mahmud', bn: 'রাফিদ মাহমুদ', gender: 'MALE', dob: '2022-03-04', brn: '20222611100000003', blood: 'B+', religion: 'Islam', secKey: 'PLAY_EV', roll: 3, parentKey: 'P3', addr: 'Sector 4, Uttara, Dhaka' },
    // Nursery - Lily (BV)
    { code: 'AIS-2027-BV-101', en: 'Nusrat Jahan Mim', bn: 'নুসরাত জাহান মিম', gender: 'FEMALE', dob: '2021-02-14', brn: '20212611100000101', blood: 'O+', religion: 'Islam', secKey: 'NUR_BV', roll: 1, parentKey: 'P4', addr: 'Sector 11, Uttara, Dhaka' },
    { code: 'AIS-2027-BV-102', en: 'Fahim Ahmed', bn: 'ফাহিম আহমেদ', gender: 'MALE', dob: '2021-09-22', brn: '20212611100000102', blood: 'AB+', religion: 'Islam', secKey: 'NUR_BV', roll: 2, parentKey: 'P5', addr: 'Sector 10, Uttara, Dhaka' },
    { code: 'AIS-2027-BV-103', en: 'Samiha Chowdhury', bn: 'সামিহা চৌধুরী', gender: 'FEMALE', dob: '2021-11-08', brn: '20212611100000103', blood: 'A+', religion: 'Islam', secKey: 'NUR_BV', roll: 3, parentKey: 'P6', addr: 'Dakshinkhan, Dhaka' },
    // KG - Tulip (EV)
    { code: 'AIS-2027-EV-201', en: 'Rayyan Siddiqui', bn: 'রাইয়ান সিদ্দিকী', gender: 'MALE', dob: '2020-04-11', brn: '20202611100000201', blood: 'O+', religion: 'Islam', secKey: 'KG_EV', roll: 1, parentKey: 'P2', addr: 'Sector 7, Uttara, Dhaka' },
    { code: 'AIS-2027-EV-202', en: 'Lamia Islam', bn: 'লামিয়া ইসলাম', gender: 'FEMALE', dob: '2020-06-27', brn: '20202611100000202', blood: 'B-', religion: 'Islam', secKey: 'KG_EV', roll: 2, parentKey: 'P7', addr: 'Sector 13, Uttara, Dhaka' },
    { code: 'AIS-2027-EV-203', en: 'Arian Karim', bn: 'আরিয়ান করিম', gender: 'MALE', dob: '2020-10-05', brn: '20202611100000203', blood: 'A+', religion: 'Islam', secKey: 'KG_EV', roll: 3, parentKey: 'P3', addr: 'Sector 4, Uttara, Dhaka' },
    // Class 1 - Padma (BV)
    { code: 'AIS-2027-BV-111', en: 'Tahmid Hasan', bn: 'তাহমিদ হাসান', gender: 'MALE', dob: '2019-01-16', brn: '20192611100000111', blood: 'B+', religion: 'Islam', secKey: 'C1_BV', roll: 1, parentKey: 'P4', enablePin: true, addr: 'Sector 11, Uttara, Dhaka' },
    { code: 'AIS-2027-BV-112', en: 'Maliha Noor', bn: 'মালিহা নূর', gender: 'FEMALE', dob: '2019-08-30', brn: '20192611100000112', blood: 'O+', religion: 'Islam', secKey: 'C1_BV', roll: 2, parentKey: 'P5', addr: 'Sector 10, Uttara, Dhaka' },
    { code: 'AIS-2027-BV-113', en: 'Sadman Sakib', bn: 'সাদমান সাকিব', gender: 'MALE', dob: '2019-12-12', brn: '20192611100000113', blood: 'A+', religion: 'Islam', secKey: 'C1_BV', roll: 3, parentKey: 'P6', addr: 'Dakshinkhan, Dhaka' },
    // Class 3 - Shapla (BV) [Tasnim is roll 5]
    { code: 'AIS-2027-BV-302', en: 'Nafis Iqbal', bn: 'নাফিস ইকবাল', gender: 'MALE', dob: '2017-05-21', brn: '20172611100000302', blood: 'O-', religion: 'Islam', secKey: 'C3_BV', roll: 1, parentKey: 'P7', enablePin: true, addr: 'Sector 13, Uttara, Dhaka' },
    { code: 'AIS-2027-BV-303', en: 'Anika Rahman', bn: 'আনিকা রহমান', gender: 'FEMALE', dob: '2017-09-03', brn: '20172611100000303', blood: 'B+', religion: 'Islam', secKey: 'C3_BV', roll: 2, parentKey: 'P4', addr: 'Sector 11, Uttara, Dhaka' },
    // Class 5 - Meghna (EV)
    { code: 'AIS-2027-EV-501', en: 'Zarif Hossain', bn: 'জারিফ হোসেন', gender: 'MALE', dob: '2015-02-09', brn: '20152611100000501', blood: 'A+', religion: 'Islam', secKey: 'C5_EV', roll: 1, parentKey: 'P2', enablePin: true, addr: 'Sector 7, Uttara, Dhaka' },
    { code: 'AIS-2027-EV-502', en: 'Sumaiya Akter Ritu', bn: 'সুমাইয়া আক্তার রিতু', gender: 'FEMALE', dob: '2015-06-15', brn: '20152611100000502', blood: 'O+', religion: 'Islam', secKey: 'C5_EV', roll: 2, parentKey: 'P3', addr: 'Sector 4, Uttara, Dhaka' },
    { code: 'AIS-2027-EV-503', en: 'Mahin Islam', bn: 'মাহিন ইসলাম', gender: 'MALE', dob: '2015-11-28', brn: '20152611100000503', blood: 'B+', religion: 'Islam', secKey: 'C5_EV', roll: 3, parentKey: 'P6', addr: 'Dakshinkhan, Dhaka' },
  ];

  const studentByCode = new Map<string, { id: string; secKey: string; nameEn: string; clsKey: string }>();
  const existingKids = await prisma.student.findMany({ where: { studentCode: { in: ['AIS-2027-EV-001', 'AIS-2027-BV-301'] } } });
  for (const ek of existingKids) {
    studentByCode.set(ek.studentCode, {
      id: ek.id,
      secKey: ek.studentCode === 'AIS-2027-EV-001' ? 'PLAY_EV' : 'C3_BV',
      nameEn: ek.nameEn,
      clsKey: ek.studentCode === 'AIS-2027-EV-001' ? 'PLAY' : 'CLASS_3',
    });
  }

  for (const s of newStudents) {
    const spec = sectionSpecs.find((x) => x.key === s.secKey)!;
    const g = guardianByKey[s.parentKey];
    const st = await prisma.student.upsert({
      where: { studentCode: s.code },
      update: {},
      create: {
        campusId: campus.id,
        studentCode: s.code,
        nameEn: s.en,
        nameBn: s.bn,
        gender: s.gender,
        dateOfBirth: new Date(`${s.dob}T00:00:00.000Z`),
        brn: s.brn,
        bloodGroup: s.blood,
        religion: s.religion,
        presentAddress: s.addr,
        admissionDate: new Date('2027-01-01T00:00:00.000Z'),
      },
    });
    studentByCode.set(s.code, { id: st.id, secKey: s.secKey, nameEn: s.en, clsKey: spec.cls });

    await prisma.studentEnrollment.upsert({
      where: { studentId_academicYearId: { studentId: st.id, academicYearId: year.id } },
      update: {},
      create: {
        studentId: st.id,
        academicYearId: year.id,
        versionId: verByCode.get(spec.ver)!,
        shiftId: spec.shiftId,
        classLevelId: clsByCode.get(spec.cls)!,
        sectionId: secIdByKey[s.secKey],
        rollNumber: s.roll,
      },
    });
    await prisma.studentGuardian.upsert({
      where: { studentId_guardianId: { studentId: st.id, guardianId: g.id } },
      update: {},
      create: {
        studentId: st.id,
        guardianId: g.id,
        relation: g.relation,
        isPrimary: true,
        isAuthorizedPickup: true,
        canViewResults: true,
        canPayFees: true,
        canApplyLeave: true,
        canManageStudentLogin: true,
      },
    });
    await prisma.studentPortalControl.upsert({
      where: { studentId: st.id },
      update: {},
      create: {
        studentId: st.id,
        isLoginEnabled: Boolean(s.enablePin),
        pinHash: s.enablePin ? studentPinHash : null,
        allowedModulesJson: ['MY_DAY', 'HOMEWORK', 'STUDY_MATERIALS', 'ATTENDANCE_BADGES', 'RESULTS', 'NOTICES'],
        updatedByGuardianId: g.id,
      },
    });
    const qrToken = `AIS-PK-${s.code.slice(-6).replace('-', '')}`;
    await prisma.authorizedPickup.upsert({
      where: { qrToken },
      update: {},
      create: {
        studentId: st.id,
        fullName: g.name,
        relation: g.relation === 'MOTHER' ? 'Mother' : 'Father',
        phone: g.phone,
        qrToken,
        isActive: true,
      },
    });
  }

  // ------------------------------------------------------------------
  // 6. Conflict-Free Sun–Thu Class Routines for ALL 6 Sections
  //    (Each section has its own dedicated class teacher => zero clash!)
  // ------------------------------------------------------------------
  const routineTemplate: Array<{ day: SchoolDay; start: string; end: string; subj: string }> = [
    { day: 'SUN', start: '08:00', end: '08:40', subj: 'BAN' },
    { day: 'SUN', start: '08:45', end: '09:25', subj: 'ENG' },
    { day: 'MON', start: '08:00', end: '08:40', subj: 'MATH' },
    { day: 'MON', start: '08:45', end: '09:25', subj: 'ART' },
    { day: 'TUE', start: '08:00', end: '08:40', subj: 'SCI' },
    { day: 'TUE', start: '08:45', end: '09:25', subj: 'REL_ISLAM' },
    { day: 'WED', start: '08:00', end: '08:40', subj: 'BGS' },
    { day: 'WED', start: '08:45', end: '09:25', subj: 'BAN' },
    { day: 'THU', start: '08:00', end: '08:40', subj: 'ENG' },
    { day: 'THU', start: '08:45', end: '09:25', subj: 'ICT' },
  ];
  const secTeacherPairs: Array<[string, string, string]> = [
    ['PLAY_EV', 'T_PLAY', '101'],
    ['NUR_BV', 'T_NUR', '102'],
    ['KG_EV', 'T_KG', '103'],
    ['C1_BV', 'T_C1', '201'],
    ['C5_EV', 'T_C5', '302'],
  ];
  for (const [secKey, tKey, room] of secTeacherPairs) {
    const secId = secIdByKey[secKey];
    const existingCount = await prisma.classRoutineSlot.count({ where: { sectionId: secId } });
    if (existingCount === 0) {
      const slots = (secKey === 'PLAY_EV' || secKey === 'NUR_BV' || secKey === 'KG_EV')
        ? routineTemplate.filter((r) => !['BGS', 'ICT', 'SCI'].includes(r.subj))
        : routineTemplate;
      await prisma.classRoutineSlot.createMany({
        data: slots.map((sl) => ({
          sectionId: secId,
          subjectId: subjByCode.get(sl.subj)!,
          teacherUserId: teacherUserByKey[tKey],
          dayOfWeek: sl.day,
          startTime: sl.start,
          endTime: sl.end,
          roomNumber: room,
        })),
      });
    }
  }

  // ------------------------------------------------------------------
  // 7. 5 Recent School Days of Attendance Across All 6 Sections
  // ------------------------------------------------------------------
  const attDates = ['2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31'];
  const statuses: AttendanceStatus[] = ['PRESENT', 'PRESENT', 'PRESENT', 'PRESENT', 'PRESENT', 'PRESENT', 'PRESENT', 'LATE', 'PRESENT', 'ABSENT', 'PRESENT', 'LEAVE'];
  let idx = 0;
  for (const [code, info] of studentByCode.entries()) {
    for (const dStr of attDates) {
      idx++;
      const status = code === 'AIS-2027-BV-301' || code === 'AIS-2027-EV-001' ? 'PRESENT' : statuses[idx % statuses.length];
      const date = new Date(`${dStr}T00:00:00.000Z`);
      await prisma.studentAttendance.upsert({
        where: { studentId_date: { studentId: info.id, date } },
        update: {},
        create: {
          studentId: info.id,
          sectionId: secIdByKey[info.secKey],
          date,
          status,
          remark: status === 'LATE' ? 'Traffic jam at Uttara' : status === 'LEAVE' ? 'Sick leave note submitted' : null,
          markedById: mainTeacher.id,
        },
      });
    }
  }

  // ------------------------------------------------------------------
  // 8. Bilingual Homework / Digital Diary (add across all new sections)
  // ------------------------------------------------------------------
  const hwCount = await prisma.homework.count();
  if (hwCount < 5) {
    await prisma.homework.createMany({
      data: [
        { sectionId: secIdByKey['NUR_BV'], subjectId: subjByCode.get('BAN')!, authorId: teacherUserByKey['T_NUR'], titleEn: 'Practice স্বরবর্ণ (অ–ঈ)', titleBn: 'স্বরবর্ণ অনুশীলন (অ–ঈ)', bodyEn: 'Trace অ, আ, ই, ঈ two lines neatly in Bangla copy.', bodyBn: 'বাংলা খাতায় অ, আ, ই, ঈ দুই লাইন সুন্দর করে লিখে আনতে হবে।', dueDate: new Date('2027-01-05T00:00:00.000Z') },
        { sectionId: secIdByKey['KG_EV'], subjectId: subjByCode.get('MATH')!, authorId: teacherUserByKey['T_KG'], titleEn: 'Numbers 1–50 & Shapes', titleBn: 'সংখ্যা ১–৫০ ও জ্যামিতিক আকার', bodyEn: 'Write numbers 1–50 and color circle, square, triangle.', bodyBn: '১ থেকে ৫০ পর্যন্ত সংখ্যা লেখো ও বৃত্ত, বর্গ, ত্রিভুজ রঙ করো।', dueDate: new Date('2027-01-05T00:00:00.000Z') },
        { sectionId: secIdByKey['C1_BV'], subjectId: subjByCode.get('ENG')!, authorId: teacherUserByKey['T_C1'], titleEn: 'My Family (5 Short Sentences)', titleBn: 'আমার পরিবার (৫টি ছোট বাক্য)', bodyEn: 'Write 5 simple sentences about your family in English notebook.', bodyBn: 'তোমার পরিবার সম্পর্কে ইংরেজি খাতায় ৫টি সহজ বাক্য লেখো।', dueDate: new Date('2027-01-06T00:00:00.000Z') },
        { sectionId: secIdByKey['C5_EV'], subjectId: subjByCode.get('SCI')!, authorId: teacherUserByKey['T_C5'], titleEn: 'Chapter 1: Living & Non-living Things', titleBn: 'অধ্যায় ১: জীব ও জড় পদার্থ', bodyEn: 'Answer short questions 1–5 on page 12 and prepare for oral quiz.', bodyBn: 'পৃষ্ঠা ১২-এর ১–৫ নম্বর সংক্ষিপ্ত প্রশ্নের উত্তর লিখে মৌখিক পরীক্ষার প্রস্তুতি নাও।', dueDate: new Date('2027-01-06T00:00:00.000Z') },
        { sectionId: secIdByKey['C5_EV'], subjectId: subjByCode.get('BGS')!, authorId: teacherUserByKey['T_C5'], titleEn: 'Map of Bangladesh — 8 Divisions', titleBn: 'বাংলাদেশের মানচিত্র — ৮টি বিভাগ', bodyEn: 'Label all 8 divisions of Bangladesh on the outline map.', bodyBn: 'মানচিত্রে বাংলাদেশের ৮টি বিভাগের নাম চিহ্নিত করে আনবে।', dueDate: new Date('2027-01-07T00:00:00.000Z') },
      ],
    });
  }

  // ------------------------------------------------------------------
  // 9. Published 1st Term Marks (Class 1, 3, 5) + Play–KG Rubrics + Draft Mid-Term
  // ------------------------------------------------------------------
  const pubExam = await prisma.exam.findFirst({ where: { termCode: 'TERM_1' } });
  const existingMid = await prisma.exam.findFirst({ where: { termCode: 'MID_TERM' } });
  if (!existingMid) {
    await prisma.exam.create({
      data: {
        campusId: campus.id,
        academicYearId: year.id,
        nameEn: 'Mid-Term Examination 2027 (Draft)',
        nameBn: 'অর্ধবার্ষিক পরীক্ষা ২০২৭ (খসড়া)',
        termCode: 'MID_TERM',
        startDate: new Date('2027-07-10T00:00:00.000Z'),
        isPublished: false,
      },
    });
  }

  if (pubExam) {
    const marksPresets: Record<string, Array<[string, number, number, number]>> = {
      'AIS-2027-BV-111': [['BAN', 64, 9, 12], ['ENG', 60, 8, 11], ['MATH', 66, 9, 13], ['REL_ISLAM', 65, 9, 12], ['ART', 62, 10, 12]],
      'AIS-2027-BV-112': [['BAN', 69, 9, 13], ['ENG', 67, 9, 12], ['MATH', 68, 10, 13], ['REL_ISLAM', 66, 10, 12], ['ART', 65, 10, 13]],
      'AIS-2027-BV-113': [['BAN', 52, 7, 9], ['ENG', 48, 7, 8], ['MATH', 56, 8, 9], ['REL_ISLAM', 58, 8, 9], ['ART', 60, 8, 10]],
      'AIS-2027-BV-302': [['BAN', 59, 8, 10], ['ENG', 54, 7, 9], ['MATH', 61, 8, 10], ['SCI', 57, 8, 9], ['BGS', 62, 8, 10]],
      'AIS-2027-BV-303': [['BAN', 42, 6, 8], ['ENG', 18, 4, 6], ['MATH', 45, 7, 7], ['SCI', 49, 7, 8], ['BGS', 51, 7, 9]], // Demonstrates BD fail rule (GPA 0.00)!
      'AIS-2027-EV-501': [['BAN', 66, 9, 12], ['ENG', 68, 9, 13], ['MATH', 70, 9, 13], ['SCI', 64, 9, 12], ['BGS', 63, 9, 12]],
      'AIS-2027-EV-502': [['BAN', 61, 8, 10], ['ENG', 63, 9, 11], ['MATH', 58, 8, 10], ['SCI', 60, 8, 10], ['BGS', 64, 9, 11]],
      'AIS-2027-EV-503': [['BAN', 55, 7, 9], ['ENG', 57, 8, 9], ['MATH', 52, 7, 9], ['SCI', 54, 7, 9], ['BGS', 56, 8, 9]],
    };
    for (const [code, rows] of Object.entries(marksPresets)) {
      const info = studentByCode.get(code);
      if (!info) continue;
      for (const [subjCode, w, o, c] of rows) {
        const total = w + o + c;
        const { grade, gpa } = bdGrade(total, 100);
        await prisma.examMark.upsert({
          where: { examId_studentId_subjectId: { examId: pubExam.id, studentId: info.id, subjectId: subjByCode.get(subjCode)! } },
          update: {},
          create: {
            examId: pubExam.id,
            studentId: info.id,
            sectionId: secIdByKey[info.secKey],
            subjectId: subjByCode.get(subjCode)!,
            writtenMarks: w,
            oralMarks: o,
            ctMarks: c,
            totalMarks: total,
            fullMarks: 100,
            grade,
            gpa,
          },
        });
      }
    }

    // Play–KG Descriptive Rubrics for all remaining 8 early-years students
    const rubricRows: Array<[string, RubricLevel, RubricLevel, string]> = [
      ['AIS-2027-EV-002', 'EXCELLENT', 'EXCELLENT', 'Very neat coloring and friendly with classmates.'],
      ['AIS-2027-EV-003', 'VERY_GOOD', 'GOOD', 'Active learner; enjoys storytelling and rhymes.'],
      ['AIS-2027-BV-101', 'EXCELLENT', 'VERY_GOOD', 'বাংলা ছড়া ও ছবি আঁকায় দারুণ আগ্রহী।'],
      ['AIS-2027-BV-102', 'GOOD', 'VERY_GOOD', 'হাতের লেখা আরও চর্চা করলে দারুণ উন্নতি করবে।'],
      ['AIS-2027-BV-103', 'VERY_GOOD', 'EXCELLENT', 'সবার সঙ্গে মিলেমিশে কাজ করে এবং খুব ভদ্র।'],
      ['AIS-2027-EV-201', 'EXCELLENT', 'EXCELLENT', 'Confident English speaker and sharp in counting!'],
      ['AIS-2027-EV-202', 'VERY_GOOD', 'VERY_GOOD', 'Creative drawing skills and polite manners.'],
      ['AIS-2027-EV-203', 'GOOD', 'GOOD', 'Improving handwriting; very eager to participate.'],
    ];
    for (const [code, lvlA, lvlB, note] of rubricRows) {
      const info = studentByCode.get(code);
      if (!info) continue;
      await prisma.kgRubricEntry.upsert({
        where: { examId_studentId: { examId: pubExam.id, studentId: info.id } },
        update: {},
        create: {
          examId: pubExam.id,
          studentId: info.id,
          sectionId: secIdByKey[info.secKey],
          handwriting: lvlB,
          rhymes: lvlA,
          speaking: lvlA,
          manners: lvlA,
          hygiene: 'EXCELLENT',
          art: lvlA,
          participation: lvlB,
          teacherNote: note,
        },
      });
    }
  }

  // ------------------------------------------------------------------
  // 10. Realistic Invoices, Payments (bKash/Nagad/Cash/Bank) & Healthy Cashbook
  // ------------------------------------------------------------------
  const existingInvCount = await prisma.feeInvoice.count();
  if (existingInvCount <= 2) {
    const tuitionByCls: Record<string, number> = {
      PLAY: 3200,
      NURSERY: 2000,
      KG: 3500,
      CLASS_1: 2100,
      CLASS_3: 2200,
      CLASS_5: 4200,
    };
    const methods: PaymentMethod[] = ['BKASH', 'NAGAD', 'CASH', 'BANK', 'ROCKET'];
    let seq = 3;
    let totalNewIncome = 0;

    for (const s of newStudents) {
      const info = studentByCode.get(s.code)!;
      const due = tuitionByCls[info.clsKey] ?? 2500;
      const isPaid = seq % 3 !== 0; // ~67% paid, ~16% partial, ~17% unpaid
      const isPartial = !isPaid && seq % 2 === 0;
      const paid = isPaid ? due : isPartial ? Math.round(due / 2) : 0;
      const status = isPaid ? 'PAID' : isPartial ? 'PARTIAL' : 'UNPAID';
      const invNo = `AIS-INV-202701-${String(seq).padStart(3, '0')}`;
      const rcpNo = `AIS-RCP-2027-${String(seq).padStart(4, '0')}`;
      const method = methods[seq % methods.length];

      const exists = await prisma.feeInvoice.findUnique({ where: { invoiceNo: invNo } });
      if (!exists) {
        const inv = await prisma.feeInvoice.create({
          data: {
            campusId: campus.id,
            studentId: info.id,
            invoiceNo: invNo,
            title: 'Tuition Fee — January 2027',
            billingPeriod: '2027-01',
            amountDue: due,
            amountPaid: paid,
            status,
            dueDate: new Date('2027-01-10T00:00:00.000Z'),
          },
        });
        if (paid > 0) {
          await prisma.feePayment.create({
            data: {
              invoiceId: inv.id,
              receiptNo: rcpNo,
              amount: paid,
              method,
              txReference: method === 'CASH' ? null : `${method.slice(0, 2)}27${String(seq).padStart(4, '0')}BD`,
              collectedById: accountant.id,
            },
          });
          await prisma.cashbookEntry.create({
            data: {
              campusId: campus.id,
              type: 'INCOME',
              category: 'Student Fees',
              title: `Tuition Fee — ${info.nameEn} (${rcpNo})`,
              amount: paid,
              method,
              entryDate: new Date('2026-12-30T00:00:00.000Z'),
              recordedById: accountant.id,
            },
          });
          totalNewIncome += paid;
        }
      }
      seq++;
    }

    // Add realistic school operational income & expenses (healthy positive balance!)
    const extraLedger = [
      { type: 'INCOME' as const, category: 'Admission Fees', title: 'New Admission & Session Fees (December Batch)', amount: 45000, method: 'BANK' as PaymentMethod, entryDate: new Date('2026-12-20T00:00:00.000Z') },
      { type: 'EXPENSE' as const, category: 'Campus Rent', title: 'Uttara Campus Monthly Rent — December 2026', amount: 22000, method: 'BANK' as PaymentMethod, entryDate: new Date('2026-12-05T00:00:00.000Z') },
      { type: 'EXPENSE' as const, category: 'Transport Fuel', title: 'School Van Fuel & Driver Maintenance', amount: 6500, method: 'CASH' as PaymentMethod, entryDate: new Date('2026-12-24T00:00:00.000Z') },
      { type: 'EXPENSE' as const, category: 'Stationery & Printing', title: 'Exam Question Paper & Chalk/Marker Purchase', amount: 3800, method: 'CASH' as PaymentMethod, entryDate: new Date('2026-12-26T00:00:00.000Z') },
    ];
    for (const row of extraLedger) {
      await prisma.cashbookEntry.create({ data: { campusId: campus.id, ...row, recordedById: accountant.id } });
    }
    console.log(`  Demo fees posted (+৳${totalNewIncome} tuition + admission fees).`);
  }

  // ------------------------------------------------------------------
  // 11. Admission Inquiries CRM (4 realistic leads across pipeline stages)
  // ------------------------------------------------------------------
  if ((await prisma.admissionInquiry.count()) <= 1) {
    await prisma.admissionInquiry.createMany({
      data: [
        { campusId: campus.id, classLevelId: clsByCode.get('NURSERY')!, studentNameEn: 'Aisha Noor', studentNameBn: 'আয়েশা নূর', gender: 'FEMALE', dateOfBirth: new Date('2021-04-12T00:00:00.000Z'), versionCode: 'BANGLA', guardianName: 'Kamrul Hasan', guardianPhone: '01755000012', address: 'Sector 6, Uttara, Dhaka', status: 'CONTACTED', officeNote: 'Called parent; campus tour scheduled.' },
        { campusId: campus.id, classLevelId: clsByCode.get('KG')!, studentNameEn: 'Tarek Aziz', studentNameBn: 'তারেক আজিজ', gender: 'MALE', dateOfBirth: new Date('2020-02-20T00:00:00.000Z'), versionCode: 'ENGLISH', guardianName: 'Roksana Begum', guardianPhone: '01755000013', address: 'Sector 9, Uttara, Dhaka', status: 'INTERVIEW', officeNote: 'Oral readiness assessment on Sunday 10 AM.' },
        { campusId: campus.id, classLevelId: clsByCode.get('CLASS_2')!, studentNameEn: 'Marium Akter', studentNameBn: 'মরিয়ম আক্তার', gender: 'FEMALE', dateOfBirth: new Date('2018-07-07T00:00:00.000Z'), versionCode: 'BANGLA', guardianName: 'Nazrul Islam', guardianPhone: '01755000014', address: 'Ashkona, Dhaka', status: 'APPROVED', officeNote: 'Ready for 1-click admission & Claim Code.' },
      ],
    });
  }

  // ------------------------------------------------------------------
  // 12. Extra Notices (Public, All Portal, Staff)
  // ------------------------------------------------------------------
  const extraNotices = [
    {
      slug: 'first-term-result-published-2027',
      titleEn: '1st Term Examination 2027 Results Published Online',
      titleBn: '১ম সাময়িক পরীক্ষা ২০২৭-এর ফলাফল প্রকাশিত হয়েছে',
      bodyEn: 'Guardians can now check published BD GPA 5.0 report cards and Play–KG competency rubrics from the Parent Portal or Public Result Lookup.',
      bodyBn: 'অভিভাবকরা এখন প্যারেন্ট পোর্টাল অথবা পাবলিক রেজাল্ট পেজ থেকে জিপিএ ৫.০ ফলাফল ও প্লে–কেজি মূল্যায়ন দেখতে পারবেন।',
      audience: 'PUBLIC' as const,
      isPinned: false,
    },
    {
      slug: 'annual-picnic-study-tour-2027',
      titleEn: 'Annual Study Tour & Class Party — February 2027',
      titleBn: 'বার্ষিক শিক্ষা সফর ও ক্লাস পার্টি — ফেব্রুয়ারি ২০২৭',
      bodyEn: 'Consent forms for the Bangabandhu Safari Park / Shishu Park educational tour will be distributed next week.',
      bodyBn: 'শিক্ষা সফরের সম্মতিপত্র আগামী সপ্তাহে সকল শ্রেণির শিক্ষার্থীদের মধ্যে বিতরণ করা হবে।',
      audience: 'ALL_PORTAL' as const,
      isPinned: false,
    },
    {
      slug: 'staff-monthly-coordination-meeting',
      titleEn: 'Monthly Teachers Coordination Meeting (Thursday 2 PM)',
      titleBn: 'মাসিক শিক্ষক সমন্বয় সভা (বৃহস্পতিবার দুপুর ২টা)',
      bodyEn: 'All class teachers are requested to bring updated attendance registers and lesson plans to the Principal conference room.',
      bodyBn: 'সকল শ্রেণি শিক্ষককে হালনাগাদ হাজিরা খাতা ও পাঠ পরিকল্পনা নিয়ে অধ্যক্ষের সভাকক্ষে উপস্থিত থাকতে অনুরোধ করা হচ্ছে।',
      audience: 'STAFF' as const,
      isPinned: true,
    },
    {
      slug: 'annual-sports-cultural-week-2027',
      titleEn: 'Annual Sports, Art & Cultural Week 2027 — Full Schedule & Parent Guidelines',
      titleBn: 'বার্ষিক ক্রীড়া, চিত্রাঙ্কন ও সাংস্কৃতিক সপ্তাহ ২০২৭ — পূর্ণাঙ্গ সময়সূচি ও অভিভাবক নির্দেশিকা',
      bodyEn:
        'Dear Parents and Guardians,\n\nWe are delighted to announce that Advance International School will host its Annual Sports, Art & Cultural Week 2027 from Sunday, 24 January to Thursday, 28 January 2027 at our Uttara campus playground and auditorium. This week-long celebration is thoughtfully designed for every student from Play, Nursery, and KG through Class 5 (both Bangla Version and English Version) to build confidence, teamwork, creativity, and joyful sportsmanship.\n\nSchedule Highlights:\n• Sunday (24 Jan): Opening ceremony, national anthem parade, and Play–KG fun races (ball balance, musical chairs, frog jump).\n• Monday (25 Jan): Primary track & field events (50m sprint, relay race, sack race) for Classes 1–5.\n• Tuesday (26 Jan): Inter-class drawing, handwriting (Bangla & English), and craft exhibition.\n• Wednesday (27 Jan): Recitation, storytelling, rhyme competition, and patriotic song showcase.\n• Thursday (28 Jan): Grand finale cultural program, prize-giving ceremony, and family refreshments.\n\nImportant Guidelines for Guardians:\n1. Students must arrive by 8:00 AM in proper white sports uniform, clean canvas shoes, and school ID card.\n2. Please send a labeled water bottle, light snacks, and a cap on outdoor sports days. Drinking water stations and first-aid support will remain available throughout the campus.\n3. Gate release strictly requires your Authorized Pickup Pass (QR code or physical card) from the school gate security desk.\n4. Participation certificates will be awarded to all early-years learners (Play–KG), and trophies will be presented to winners in each age category.\n\nWe warmly invite all families to cheer for our young champions on the closing day. For any queries, please contact the school office Sunday–Thursday (8:00 AM – 4:00 PM) or message your child’s class teacher via the Parent Portal.\n\nWarm regards,\nPrincipal & Cultural Committee\nAdvance International School, Dhaka',
      bodyBn:
        'প্রিয় অভিভাবকবৃন্দ,\n\nআনন্দের সাথে জানানো যাচ্ছে যে, অ্যাডভান্স ইন্টারন্যাশনাল স্কুলে আগামী ২৪ জানুয়ারি (রবিবার) থেকে ২৮ জানুয়ারি (বৃহস্পতিবার) ২০২৭ পর্যন্ত উত্তরা ক্যাম্পাস মাঠে ও অডিটোরিয়ামে “বার্ষিক ক্রীড়া, চিত্রাঙ্কন ও সাংস্কৃতিক সপ্তাহ ২০২৭” অনুষ্ঠিত হতে যাচ্ছে। প্লে, নার্সারি, কেজি থেকে ৫ম শ্রেণি পর্যন্ত বাংলা ও ইংরেজি উভয় ভার্সনের শিক্ষার্থীদের আত্মবিশ্বাস, দলগত চেতনা, সৃজনশীলতা ও আনন্দময় খেলাধুলার মানসিকতা গড়ে তোলাই এই আয়োজনের মূল লক্ষ্য।\n\nঅনুষ্ঠান সূচি:\n• রবিবার (২৪ জানুয়ারি): উদ্বোধনী অনুষ্ঠান, কুচকাওয়াজ এবং প্লে–কেজি শিক্ষার্থীদের আনন্দময় খেলা (বল ব্যালেন্স, মিউজিক্যাল চেয়ার, ব্যাঙ লাফ)।\n• সোমবার (২৫ জানুয়ারি): ১ম–৫ম শ্রেণির দৌড় প্রতিযোগিতা, রিলে রেস ও বস্তা দৌড়।\n• মঙ্গলবার (২৬ জানুয়ারি): চিত্রাঙ্কন, বাংলা ও ইংরেজি সুন্দর হাতের লেখা এবং কারুকাজ প্রদর্শনী।\n• বুধবার (২৭ জানুয়ারি): আবৃত্তি, ছড়া গান, গল্প বলা ও দেশাত্মবোধক সংগীত প্রতিযোগিতা।\n• বৃহস্পতিবার (২৮ জানুয়ারি): সমাপনী সাংস্কৃতিক অনুষ্ঠান, পুরস্কার বিতরণী ও আপ্যায়ন।\n\nঅভিভাবকদের জন্য জরুরি নির্দেশনা:\n১. সকল শিক্ষার্থীকে সকাল ৮:০০ টার মধ্যে সাদা স্পোর্টস ইউনিফর্ম, পরিষ্কার কেডস ও স্কুল আইডি কার্ডসহ উপস্থিত থাকতে হবে।\n২. মাঠের দিনগুলোতে সাথে নাম লেখা পানির বোতল, হালকা নাস্তা ও ক্যাপ দেওয়ার অনুরোধ করা হচ্ছে। ক্যাম্পাসে বিশুদ্ধ পানীয় জল ও প্রাথমিক চিকিৎসার ব্যবস্থা থাকবে।\n৩. ছুটি শেষে শিক্ষার্থীকে বাসায় নিতে গেটে অবশ্যই অনুমোদিত পিকআপ পাস (QR কোড বা কার্ড) প্রদর্শন করতে হবে।\n৪. প্লে–কেজি শ্রেণির সকল অংশগ্রহণকারীকে উৎসাহ সনদ এবং প্রতিটি বিভাগে বিজয়ীদের ট্রফি প্রদান করা হবে।\n\nসমাপনী অনুষ্ঠানে আমাদের ক্ষুদে চ্যাম্পিয়নদের উৎসাহিত করতে সকল অভিভাবককে সাদর আমন্ত্রণ জানাচ্ছি। বিস্তারিত জানতে রবি–বৃহঃ সকাল ৮:০০টা থেকে বিকেল ৪:০০টার মধ্যে অফিসে যোগাযোগ করুন।\n\nশুভেচ্ছান্তে,\nঅধ্যক্ষ ও সাংস্কৃতিক কমিটি\nঅ্যাডভান্স ইন্টারন্যাশনাল স্কুল, ঢাকা',
      audience: 'PUBLIC' as const,
      isPinned: true,
    },
    {
      slug: 'class-timing-uniform-ptm-guidelines-2027',
      titleEn: 'Updated Class Routine, Uniform Policy & Parent–Teacher Meeting Guidelines (2027)',
      titleBn: 'হালনাগাদ ক্লাস সময়সূচি, ইউনিফর্ম নীতিমালা ও অভিভাবক–শিক্ষক সভার নির্দেশিকা (২০২৭)',
      bodyEn:
        'Dear Parents and Guardians,\n\nTo ensure smooth daily operations across both Morning and Day shifts for the 2027 academic year, please review the updated campus timings, uniform checklist, and Parent–Teacher Meeting (PTM) guidelines below.\n\nCampus Hours & Weekend:\n• Working Days: Sunday to Thursday (Friday & Saturday are weekly holidays).\n• Morning Shift (Play, Nursery, KG, Class 1–3): 8:00 AM – 11:30 AM (Assembly begins promptly at 7:55 AM).\n• Day Shift (Classes 4–5): 12:00 PM – 4:00 PM (Gate opens at 11:45 AM).\n• Administrative Office: 8:00 AM – 4:00 PM (Sunday–Thursday).\n\nUniform & Digital Diary Reminder:\nStudents are expected to arrive in clean, ironed school uniform with trimmed nails, neat hair, and black polished shoes (white canvas shoes on Wednesday sports/activity periods). Guardians are kindly requested to check the Digital Diary / Homework section inside the Parent Portal every evening so children remain well prepared without last-minute stress.\n\nMonthly Fee Payment & Parent–Teacher Meetings:\n1. Monthly tuition fees are due by the 10th of each month. Payments are accepted via Cash at the accounts counter, Bank Deposit, bKash, Nagad, or Rocket — every payment issues a bilingual dual-copy Money Receipt (Student Copy & Office Copy).\n2. Scheduled Parent–Teacher Meetings will be held on the last Thursday of each month from 11:45 AM to 1:30 PM. Parents may discuss handwriting, classroom participation, reading fluency, and early-years rubric progress directly with the class teacher.\n3. Please keep your phone number updated in the school office to receive important notices and emergency gate alerts promptly.\n\nThank you for your continued trust and partnership in shaping a caring, safe, and high-achieving learning environment for our children.\n\nSincerely,\nOffice of the Principal\nAdvance International School',
      bodyBn:
        'প্রিয় অভিভাবকবৃন্দ,\n\n২০২৭ শিক্ষাবর্ষে প্রভাতি ও দিবা—উভয় শিফটের কার্যক্রম সুশৃঙ্খলভাবে পরিচালনার জন্য হালনাগাদ ক্লাস সময়সূচি, ইউনিফর্ম নিয়মাবলি এবং অভিভাবক–শিক্ষক সভার (PTM) নির্দেশিকা নিচে প্রদান করা হলো।\n\nস্কুল সময়সূচি ও সাপ্তাহিক ছুটি:\n• কর্মদিবস: রবিবার থেকে বৃহস্পতিবার (শুক্রবার ও শনিবার সাপ্তাহিক ছুটি)।\n• প্রভাতি শিফট (প্লে, নার্সারি, কেজি ও ১ম–৩য় শ্রেণি): সকাল ৮:০০টা – ১১:৩০টা (অ্যাসেম্বলি সকাল ৭:৫৫টায়)।\n• দিবা শিফট (৪র্থ–৫ম শ্রেণি): দুপুর ১২:০০টা – বিকেল ৪:০০টা (গেট খুলবে ১১:৪৫টায়)।\n• অফিস সময়: রবিবার–বৃহস্পতিবার, সকাল ৮:০০টা – বিকেল ৪:০০টা।\n\nইউনিফর্ম ও ডিজিটাল ডায়েরি:\nসকল শিক্ষার্থীকে পরিষ্কার ও ইস্ত্রি করা স্কুল ইউনিফর্ম, পরিচ্ছন্ন নখ ও চুল এবং কালো জুতা পরে আসার অনুরোধ করা হচ্ছে (বুধবার খেলাধুলা/অ্যাক্টিভিটির দিনে সাদা কেডস)। শিশুর দৈনন্দিন পাঠ ও বাড়ির কাজ জানতে প্রতি সন্ধ্যায় প্যারেন্ট পোর্টালের ডিজিটাল ডায়েরি নিয়মিত দেখুন।\n\nমাসিক বেতন পরিশোধ ও অভিভাবক–শিক্ষক সভা:\n১. প্রতি মাসের ১০ তারিখের মধ্যে মাসিক টিউশন ফি পরিশোধ করার অনুরোধ করা হচ্ছে। নগদ (ক্যাশ), ব্যাংক, বিকাশ, নগদ ও রকেটের মাধ্যমে ফি পরিশোধ করা যায় এবং প্রতিটি পেমেন্টে দ্বিভাষিক ডুয়েল-কপি মানি রসিদ (শিক্ষার্থী কপি ও অফিস কপি) দেওয়া হয়।\n২. প্রতি মাসের শেষ বৃহস্পতিবার সকাল ১১:৪৫টা থেকে দুপুর ১:৩০টা পর্যন্ত অভিভাবক–শিক্ষক সভা অনুষ্ঠিত হবে। এখানে সন্তানের হাতের লেখা, পড়াশোনার অগ্রগতি ও প্লে–কেজি মূল্যায়ন বিষয়ে শ্রেণি শিক্ষকের সাথে সরাসরি আলোচনা করতে পারবেন।\n৩. জরুরি নোটিশ ও গেট নিরাপত্তা আপডেট পেতে স্কুলে আপনার বর্তমান মোবাইল নম্বর হালনাগাদ রাখুন।\n\nআপনার আন্তরিক সহযোগিতার জন্য ধন্যবাদ।\n\nবিনীত,\nঅধ্যক্ষের কার্যালয়\nঅ্যাডভান্স ইন্টারন্যাশনাল স্কুল',
      audience: 'PUBLIC' as const,
      isPinned: false,
    },
  ];
  for (const n of extraNotices) {
    await prisma.notice.upsert({
      where: { slug: n.slug },
      update: {},
      create: { campusId: campus.id, authorId: superAdmin.id, ...n, isPublished: true, publishedAt: new Date() },
    });
  }

  // ------------------------------------------------------------------
  // 13. Staff Leave Requests & Monthly Payroll (Paid Dec + Draft Jan + Eid Bonus)
  // ------------------------------------------------------------------
  if ((await prisma.staffLeaveRequest.count()) === 0) {
    await prisma.staffLeaveRequest.createMany({
      data: [
        { staffUserId: teacherUserByKey['T_PLAY'], leaveType: 'CASUAL', startDate: new Date('2027-01-05T00:00:00.000Z'), endDate: new Date('2027-01-06T00:00:00.000Z'), reason: 'Family program in Sylhet', status: 'PENDING' },
        { staffUserId: teacherUserByKey['T_C1'], leaveType: 'SICK', startDate: new Date('2026-12-22T00:00:00.000Z'), endDate: new Date('2026-12-23T00:00:00.000Z'), reason: 'Viral fever recovery', status: 'APPROVED', reviewedById: superAdmin.id, reviewedAt: new Date('2026-12-21T00:00:00.000Z'), reviewNote: 'Get well soon. Substitute assigned.' },
      ],
    });
  }

  const payrollSpecs = [
    { staffId: teacherUserByKey['T_PLAY'], month: '2026-12', basic: 16000, allow: 1500, bonus: 8000, ded: 0, status: 'PAID' as const, note: 'Paid with Winter/Festival allowance' },
    { staffId: teacherUserByKey['T_NUR'], month: '2027-01', basic: 16500, allow: 1500, bonus: 0, ded: 0, status: 'DRAFT' as const, note: 'January 2027 draft' },
    { staffId: teacherUserByKey['T_KG'], month: '2027-01', basic: 17500, allow: 2000, bonus: 0, ded: 500, status: 'DRAFT' as const, note: '1 day unpaid leave deduction' },
    { staffId: teacherUserByKey['T_C1'], month: '2027-01', basic: 18000, allow: 2000, bonus: 0, ded: 0, status: 'DRAFT' as const, note: 'January 2027 draft' },
    { staffId: teacherUserByKey['T_C5'], month: '2027-01', basic: 22000, allow: 3000, bonus: 0, ded: 0, status: 'DRAFT' as const, note: 'Senior teacher scale' },
  ];
  for (const pr of payrollSpecs) {
    const netPay = pr.basic + pr.allow + pr.bonus - pr.ded;
    await prisma.payrollRecord.upsert({
      where: { staffUserId_monthPeriod: { staffUserId: pr.staffId, monthPeriod: pr.month } },
      update: {},
      create: {
        campusId: campus.id,
        staffUserId: pr.staffId,
        monthPeriod: pr.month,
        basicSalary: pr.basic,
        allowance: pr.allow,
        festivalBonus: pr.bonus,
        deduction: pr.ded,
        netPay,
        status: pr.status,
        paidMethod: pr.status === 'PAID' ? 'BANK' : null,
        paidAt: pr.status === 'PAID' ? new Date('2026-12-30T00:00:00.000Z') : null,
        note: pr.note,
      },
    });
  }

  console.log('Rich Bangladesh demo seed complete!');
}
