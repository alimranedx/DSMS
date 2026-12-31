export const SCHOOL_DEFAULTS = {
  nameEn: 'Advance International School',
  nameBn: 'অ্যাডভান্স ইন্টারন্যাশনাল স্কুল',
  shortCode: 'AIS',
  timezone: 'Asia/Dhaka',
  currency: 'BDT',
  currencySymbol: '৳',
  weekendDays: ['FRI', 'SAT'] as const,
} as const;

export const VERSIONS = ['BANGLA', 'ENGLISH'] as const;
export type AcademicVersionCode = (typeof VERSIONS)[number];

export const SHIFTS = ['MORNING', 'DAY'] as const;
export type ShiftCode = (typeof SHIFTS)[number];

export const DEFAULT_CLASS_LEVELS = [
  { code: 'PLAY', nameEn: 'Play', nameBn: 'প্লে', sortOrder: 1, isEarlyYears: true },
  { code: 'NURSERY', nameEn: 'Nursery', nameBn: 'নার্সারি', sortOrder: 2, isEarlyYears: true },
  { code: 'KG', nameEn: 'KG', nameBn: 'কেজি', sortOrder: 3, isEarlyYears: true },
  { code: 'CLASS_1', nameEn: 'Class 1', nameBn: '১ম শ্রেণি', sortOrder: 4, isEarlyYears: false },
  { code: 'CLASS_2', nameEn: 'Class 2', nameBn: '২য় শ্রেণি', sortOrder: 5, isEarlyYears: false },
  { code: 'CLASS_3', nameEn: 'Class 3', nameBn: '৩য় শ্রেণি', sortOrder: 6, isEarlyYears: false },
  { code: 'CLASS_4', nameEn: 'Class 4', nameBn: '৪র্থ শ্রেণি', sortOrder: 7, isEarlyYears: false },
  { code: 'CLASS_5', nameEn: 'Class 5', nameBn: '৫ম শ্রেণি', sortOrder: 8, isEarlyYears: false },
] as const;

export const ROLE_CODES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  PRINCIPAL: 'PRINCIPAL',
  VERSION_COORDINATOR: 'VERSION_COORDINATOR',
  SHIFT_IN_CHARGE: 'SHIFT_IN_CHARGE',
  OFFICE_CLERK: 'OFFICE_CLERK',
  EXAM_CONTROLLER: 'EXAM_CONTROLLER',
  ACCOUNTANT: 'ACCOUNTANT',
  HR_OFFICER: 'HR_OFFICER',
  CLASS_TEACHER: 'CLASS_TEACHER',
  SUBJECT_TEACHER: 'SUBJECT_TEACHER',
  GATE_SUPPORT_STAFF: 'GATE_SUPPORT_STAFF',
  PARENT: 'PARENT',
  STUDENT: 'STUDENT',
} as const;

export type RoleCode = (typeof ROLE_CODES)[keyof typeof ROLE_CODES];

export const SCOPE_TYPES = {
  ALL: 'ALL',
  CAMPUS: 'CAMPUS',
  VERSION: 'VERSION',
  SHIFT: 'SHIFT',
  ASSIGNED_SECTIONS: 'ASSIGNED_SECTIONS',
  ASSIGNED_SUBJECTS: 'ASSIGNED_SUBJECTS',
  LINKED_CHILDREN: 'LINKED_CHILDREN',
  SELF: 'SELF',
} as const;

export type ScopeType = (typeof SCOPE_TYPES)[keyof typeof SCOPE_TYPES];

export const STUDENT_PORTAL_MODULES = [
  'MY_DAY',
  'HOMEWORK',
  'STUDY_MATERIALS',
  'ATTENDANCE_BADGES',
  'RESULTS',
  'NOTICES',
  'GALLERY',
] as const;

export type StudentPortalModule = (typeof STUDENT_PORTAL_MODULES)[number];

export const GUARDIAN_RELATIONS = ['FATHER', 'MOTHER', 'LOCAL_GUARDIAN'] as const;
export type GuardianRelation = (typeof GUARDIAN_RELATIONS)[number];

export const LOCALES = ['en', 'bn'] as const;
export type Locale = (typeof LOCALES)[number];
