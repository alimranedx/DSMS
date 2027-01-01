import { z } from 'zod';
import { GUARDIAN_RELATIONS, SCOPE_TYPES, STUDENT_PORTAL_MODULES } from './constants';

/** Bangladesh mobile number format: 01[3-9]XXXXXXXX (11 digits) */
export const bdPhoneSchema = z
  .string()
  .trim()
  .regex(
    /^01[3-9]\d{8}$/,
    'Must be a valid 11-digit Bangladesh mobile number (starts with 013–019, e.g. 01712345678)',
  );

/** Bangladesh 17-digit Birth Registration Number (BRN) */
export const brnSchema = z
  .string()
  .trim()
  .regex(/^\d{17}$/, 'Birth Registration Number (BRN) must be 17 digits');

/** Phone OR email identifier — both accepted for login */
export const loginSchema = z.object({
  identifier: z.string().trim().min(3, 'Email or phone number is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const studentPinLoginSchema = z.object({
  studentCode: z.string().trim().min(3, 'Student ID is required'),
  pin: z.string().trim().regex(/^\d{4,6}$/, 'PIN must be 4 to 6 digits'),
});

const optionalPhone = bdPhoneSchema.optional().or(z.literal(''));
const optionalEmail = z.string().trim().email('Invalid email address').optional().or(z.literal(''));

/** Non-admin general self-registration using email OR phone (or both) */
export const registerUserSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name is required').max(120),
    phone: optionalPhone,
    email: optionalEmail,
    password: z.string().min(6, 'Password must be at least 6 characters'),
    preferredLocale: z.enum(['en', 'bn']).default('en'),
  })
  .refine((data) => Boolean(data.phone || data.email), {
    message: 'Please provide either an email address or a Bangladesh mobile number',
    path: ['phone'],
  });

export const parentClaimRegisterSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name is required').max(120),
    phone: optionalPhone,
    email: optionalEmail,
    password: z.string().min(6, 'Password must be at least 6 characters'),
    claimCode: z.string().trim().min(6, 'Claim code is required').max(32),
    relation: z.enum(GUARDIAN_RELATIONS).default('FATHER'),
  })
  .refine((data) => Boolean(data.phone || data.email), {
    message: 'Please provide either an email address or a Bangladesh mobile number',
    path: ['phone'],
  });

export const parentChildInfoRegisterSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name is required').max(120),
    phone: optionalPhone,
    email: optionalEmail,
    password: z.string().min(6, 'Password must be at least 6 characters'),
    relation: z.enum(GUARDIAN_RELATIONS),
    studentCode: z.string().trim().min(3, 'Student ID is required').max(40),
    studentDob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format'),
    brnLast4: z.string().trim().regex(/^\d{4}$/, 'Last 4 digits of BRN required').optional().or(z.literal('')),
  })
  .refine((data) => Boolean(data.phone || data.email), {
    message: 'Please provide either an email address or a Bangladesh mobile number',
    path: ['phone'],
  });

export const switchRoleSchema = z.object({
  roleCode: z.string().trim().min(2),
});

export const reviewParentLinkSchema = z.object({
  decision: z.enum(['APPROVED', 'REJECTED']),
  note: z.string().trim().max(300).optional(),
  isAuthorizedPickup: z.boolean().optional(),
  canViewResults: z.boolean().optional(),
  canPayFees: z.boolean().optional(),
  canApplyLeave: z.boolean().optional(),
  canManageStudentLogin: z.boolean().optional(),
});

export const updateStudentPortalControlSchema = z.object({
  isLoginEnabled: z.boolean().optional(),
  newPin: z.string().trim().regex(/^\d{4,6}$/, 'PIN must be 4 to 6 digits').optional(),
  allowedModules: z.array(z.enum(STUDENT_PORTAL_MODULES)).optional(),
});

export const createRoleSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z][A-Z0-9_]{2,40}$/, 'Uppercase letters, numbers, and underscores only'),
  nameEn: z.string().trim().min(2).max(100),
  nameBn: z.string().trim().min(2).max(100),
  description: z.string().trim().max(255).optional(),
  defaultDashboard: z.string().trim().min(1).max(100).default('/portal'),
  permissionCodes: z.array(z.string()).default([]),
});

export const updateRolePermissionsSchema = z.object({
  permissionCodes: z.array(z.string()),
});

export const ADMISSION_FEE_CATEGORIES = [
  'ADMISSION',
  'SESSION',
  'MONTHLY_TUITION',
  'BOOKS_STATIONERY',
  'UNIFORM_ID',
  'EXAM_FEE',
  'OPTIONAL_SERVICE',
  'OTHER',
] as const;

export const BILLING_CYCLES = ['ONE_TIME', 'YEARLY', 'MONTHLY', 'PER_TERM', 'OPTIONAL'] as const;

export const FACILITY_CATEGORIES = [
  'EVENTS',
  'CO_CURRICULAR',
  'ACADEMIC',
  'SAFETY',
  'CARE',
] as const;

export const INFO_SECTION_TYPES = [
  'DOCUMENT',
  'SCHOLARSHIP_DISCOUNT',
  'NOTE',
  'ADDITIONAL_INFO',
] as const;

export const admissionFeeItemSchema = z.object({
  versionCode: z.enum(['ALL', 'BANGLA', 'ENGLISH']).default('ALL'),
  classLevelId: z.string().trim().optional().nullable(),
  category: z.enum(ADMISSION_FEE_CATEGORIES),
  labelEn: z.string().trim().min(2).max(140),
  labelBn: z.string().trim().min(2).max(140),
  amount: z.coerce.number().min(0).max(1000000),
  billingCycle: z.enum(BILLING_CYCLES),
  noteEn: z.string().trim().max(300).optional().nullable(),
  noteBn: z.string().trim().max(300).optional().nullable(),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});

export const schoolFacilitySchema = z.object({
  category: z.enum(FACILITY_CATEGORIES),
  icon: z.string().trim().min(1).max(40).default('Sparkles'),
  titleEn: z.string().trim().min(2).max(120),
  titleBn: z.string().trim().min(2).max(120),
  descriptionEn: z.string().trim().min(2).max(400),
  descriptionBn: z.string().trim().min(2).max(400),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export const admissionInfoSectionSchema = z.object({
  sectionType: z.enum(INFO_SECTION_TYPES),
  titleEn: z.string().trim().min(2).max(160),
  titleBn: z.string().trim().min(2).max(160),
  bodyEn: z.string().trim().min(2).max(1500),
  bodyBn: z.string().trim().min(2).max(1500),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});

export type AdmissionFeeItemInput = z.infer<typeof admissionFeeItemSchema>;
export type SchoolFacilityInput = z.infer<typeof schoolFacilitySchema>;
export type AdmissionInfoSectionInput = z.infer<typeof admissionInfoSectionSchema>;

// ============================================================
// CORE ERP STRICT ZOD SCHEMAS (P0 Validation Hardening)
// ============================================================

export const createSectionSchema = z.object({
  versionId: z.string().trim().min(5),
  shiftId: z.string().trim().min(5),
  classLevelId: z.string().trim().min(5),
  name: z.string().trim().min(1, 'Section name is required').max(60),
  capacity: z.coerce.number().int().min(1).max(200).default(35),
  roomNumber: z.string().trim().max(30).optional().nullable(),
});

export const createSubjectSchema = z.object({
  code: z.string().trim().min(2).max(32),
  nameEn: z.string().trim().min(2).max(100),
  nameBn: z.string().trim().min(1).max(100),
  isOptional: z.boolean().optional(),
  religion: z.string().trim().max(30).optional().nullable(),
});

export const admitStudentSchema = z.object({
  nameEn: z.string().trim().min(2).max(150),
  nameBn: z.string().trim().min(1).max(150),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format'),
  brn: z.string().trim().regex(/^\d{17}$/, 'BRN must be 17 digits').optional().or(z.literal('')),
  bloodGroup: z.string().trim().max(5).optional().or(z.literal('')),
  religion: z.string().trim().max(30).optional().or(z.literal('')),
  presentAddress: z.string().trim().max(400).optional().or(z.literal('')),
  sectionId: z.string().trim().min(5),
  rollNumber: z.coerce.number().int().min(1).max(500).optional(),
  guardianName: z.string().trim().min(2).max(120),
  guardianPhone: bdPhoneSchema,
  guardianRelation: z.enum(GUARDIAN_RELATIONS).optional(),
});

export const updateStudentSchema = z.object({
  nameEn: z.string().trim().min(2).max(150).optional(),
  nameBn: z.string().trim().min(1).max(150).optional(),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']).optional(),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  brn: z.string().trim().regex(/^\d{17}$/).optional().or(z.literal('')).nullable(),
  bloodGroup: z.string().trim().max(5).optional().or(z.literal('')).nullable(),
  religion: z.string().trim().max(30).optional().or(z.literal('')).nullable(),
  presentAddress: z.string().trim().max(400).optional().or(z.literal('')).nullable(),
  medicalNotes: z.string().trim().max(500).optional().or(z.literal('')).nullable(),
});

export const createPickupSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  relation: z.string().trim().min(2).max(60),
  phone: bdPhoneSchema,
  nid: z.string().trim().max(25).optional().or(z.literal('')),
});

export const bulkAttendanceSchema = z.object({
  sectionId: z.string().trim().min(5),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format'),
  items: z
    .array(
      z.object({
        studentId: z.string().trim().min(5),
        status: z.enum(['PRESENT', 'ABSENT', 'LATE', 'LEAVE']),
        remark: z.string().trim().max(200).optional().nullable(),
      }),
    )
    .min(1),
});

export const createHomeworkSchema = z.object({
  sectionId: z.string().trim().min(5),
  subjectId: z.string().trim().optional().or(z.literal('')).nullable(),
  titleEn: z.string().trim().min(2).max(180),
  titleBn: z.string().trim().min(1).max(180),
  bodyEn: z.string().trim().min(2).max(2000),
  bodyBn: z.string().trim().min(1).max(2000),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal('')).nullable(),
});

export const createNoticeSchema = z.object({
  titleEn: z.string().trim().min(2).max(200),
  titleBn: z.string().trim().min(1).max(200),
  bodyEn: z.string().trim().min(2).max(4000),
  bodyBn: z.string().trim().min(1).max(4000),
  audience: z.enum(['PUBLIC', 'ALL_PORTAL', 'STAFF']),
  isPinned: z.boolean().optional(),
  isPublished: z.boolean().optional(),
});

export const generateSectionInvoicesSchema = z.object({
  sectionId: z.string().trim().min(5),
  title: z.string().trim().min(2).max(160),
  billingPeriod: z.string().regex(/^\d{4}-\d{2}$/, 'Use YYYY-MM format'),
  amountDue: z.coerce.number().positive('Amount must be greater than zero').max(1000000),
  discount: z.coerce.number().min(0).max(1000000).default(0),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal('')).nullable(),
});

export const collectPaymentSchema = z.object({
  invoiceId: z.string().trim().min(5),
  amount: z.coerce.number().positive('Payment amount must be greater than zero').max(1000000),
  method: z.enum(['CASH', 'BKASH', 'NAGAD', 'ROCKET', 'BANK']),
  txReference: z.string().trim().max(100).optional().or(z.literal('')).nullable(),
  note: z.string().trim().max(255).optional().or(z.literal('')).nullable(),
});

export const voidPaymentSchema = z.object({
  reason: z.string().trim().min(3, 'A clear reason is required to void a receipt').max(255),
});

export const createCashbookEntrySchema = z.object({
  type: z.enum(['INCOME', 'EXPENSE']),
  category: z.string().trim().min(2).max(80),
  title: z.string().trim().min(2).max(180),
  amount: z.coerce.number().positive('Amount must be positive').max(10000000),
  method: z.enum(['CASH', 'BKASH', 'NAGAD', 'ROCKET', 'BANK']),
  entryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format'),
  note: z.string().trim().max(255).optional().or(z.literal('')).nullable(),
});

export const createExamSchema = z.object({
  nameEn: z.string().trim().min(2).max(120),
  nameBn: z.string().trim().min(1).max(120),
  termCode: z.string().trim().min(2).max(40),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal('')).nullable(),
});

export const publishExamSchema = z.object({
  isPublished: z.boolean(),
});

export const bulkMarksSchema = z.object({
  sectionId: z.string().trim().min(5),
  subjectId: z.string().trim().min(5),
  fullMarks: z.coerce.number().min(10).max(500).default(100),
  items: z
    .array(
      z.object({
        studentId: z.string().trim().min(5),
        writtenMarks: z.coerce.number().min(0).max(500),
        oralMarks: z.coerce.number().min(0).max(500),
        ctMarks: z.coerce.number().min(0).max(500),
        remark: z.string().trim().max(150).optional().nullable(),
      }),
    )
    .min(1),
});

export const createStaffSchema = z
  .object({
    fullName: z.string().trim().min(2).max(150),
    email: optionalEmail,
    phone: optionalPhone,
    password: z.string().min(6, 'Password must be at least 6 characters'),
    roleCode: z
      .string()
      .trim()
      .min(2)
      .refine((r) => r !== 'SUPER_ADMIN', { message: 'Cannot create SUPER_ADMIN from HR screen' }),
  })
  .refine((d) => Boolean(d.email || d.phone), {
    message: 'Provide either email or Bangladesh phone number',
    path: ['phone'],
  });

export type LoginInput = z.infer<typeof loginSchema>;

// ============================================================
// BATCH 2 ZOD SCHEMAS (CRM, Holidays, Routine, Rubrics, Promotion, HR)
// ============================================================

export const publicAdmissionInquirySchema = z.object({
  studentNameEn: z.string().trim().min(2).max(150),
  studentNameBn: z.string().trim().max(150).optional().or(z.literal('')),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format'),
  versionCode: z.enum(['BANGLA', 'ENGLISH']),
  classLevelId: z.string().trim().min(5),
  guardianName: z.string().trim().min(2).max(120),
  guardianPhone: bdPhoneSchema,
  guardianEmail: optionalEmail,
  address: z.string().trim().max(400).optional().or(z.literal('')),
  note: z.string().trim().max(500).optional().or(z.literal('')),
});

export const updateInquiryStatusSchema = z.object({
  status: z.enum(['NEW', 'CONTACTED', 'INTERVIEW', 'APPROVED', 'ENROLLED', 'REJECTED']),
  officeNote: z.string().trim().max(400).optional().or(z.literal('')),
});

export const updateInquirySchema = z.object({
  studentNameEn: z.string().trim().min(2).max(150),
  studentNameBn: z.string().trim().max(150).optional().or(z.literal('')),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format'),
  versionCode: z.enum(['BANGLA', 'ENGLISH']),
  classLevelId: z.string().trim().min(5),
  guardianName: z.string().trim().min(2).max(120),
  guardianPhone: bdPhoneSchema,
  guardianEmail: optionalEmail,
  address: z.string().trim().max(400).optional().or(z.literal('')),
  note: z.string().trim().max(500).optional().or(z.literal('')),
  officeNote: z.string().trim().max(400).optional().or(z.literal('')),
  status: z.enum(['NEW', 'CONTACTED', 'INTERVIEW', 'APPROVED', 'REJECTED']),
});

export const convertInquirySchema = z.object({
  sectionId: z.string().trim().min(5),
  rollNumber: z.coerce.number().int().min(1).max(500).optional(),
  brn: z.string().trim().regex(/^\d{17}$/).optional().or(z.literal('')),
});

export const createHolidaySchema = z.object({
  titleEn: z.string().trim().min(2).max(150),
  titleBn: z.string().trim().min(1).max(150),
  holidayType: z.enum(['GOVT', 'RELIGIOUS', 'VACATION', 'EVENT']),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  note: z.string().trim().max(300).optional().or(z.literal('')),
});

export const createRoutineSlotSchema = z.object({
  sectionId: z.string().trim().min(5),
  subjectId: z.string().trim().min(5),
  teacherUserId: z.string().trim().min(5),
  dayOfWeek: z.enum(['SUN', 'MON', 'TUE', 'WED', 'THU']),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, 'Use HH:MM 24h format'),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, 'Use HH:MM 24h format'),
  roomNumber: z.string().trim().max(30).optional().or(z.literal('')),
});

export const bulkKgRubricSchema = z.object({
  examId: z.string().trim().min(5),
  sectionId: z.string().trim().min(5),
  items: z
    .array(
      z.object({
        studentId: z.string().trim().min(5),
        handwriting: z.enum(['EXCELLENT', 'VERY_GOOD', 'GOOD', 'NEEDS_PRACTICE']),
        rhymes: z.enum(['EXCELLENT', 'VERY_GOOD', 'GOOD', 'NEEDS_PRACTICE']),
        speaking: z.enum(['EXCELLENT', 'VERY_GOOD', 'GOOD', 'NEEDS_PRACTICE']),
        manners: z.enum(['EXCELLENT', 'VERY_GOOD', 'GOOD', 'NEEDS_PRACTICE']),
        hygiene: z.enum(['EXCELLENT', 'VERY_GOOD', 'GOOD', 'NEEDS_PRACTICE']),
        art: z.enum(['EXCELLENT', 'VERY_GOOD', 'GOOD', 'NEEDS_PRACTICE']),
        participation: z.enum(['EXCELLENT', 'VERY_GOOD', 'GOOD', 'NEEDS_PRACTICE']),
        teacherNote: z.string().trim().max(300).optional().or(z.literal('')),
      }),
    )
    .min(1),
});

export const bulkPromoteSchema = z.object({
  targetYearId: z.string().trim().min(5),
  targetSectionId: z.string().trim().min(5),
  action: z.enum(['PROMOTED', 'REPEATED']),
  studentIds: z.array(z.string().trim().min(5)).min(1),
  startRollNumber: z.coerce.number().int().min(1).default(1),
});

export const createStaffLeaveSchema = z.object({
  leaveType: z.enum(['CASUAL', 'SICK', 'MATERNITY', 'FESTIVAL']),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  reason: z.string().trim().min(3).max(400),
});

export const reviewStaffLeaveSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
  reviewNote: z.string().trim().max(300).optional().or(z.literal('')),
});

export const createPayrollSchema = z.object({
  staffUserId: z.string().trim().min(5),
  monthPeriod: z.string().regex(/^\d{4}-\d{2}$/, 'Use YYYY-MM format'),
  basicSalary: z.coerce.number().min(0).max(500000),
  allowance: z.coerce.number().min(0).max(200000).default(0),
  festivalBonus: z.coerce.number().min(0).max(200000).default(0),
  deduction: z.coerce.number().min(0).max(200000).default(0),
  note: z.string().trim().max(255).optional().or(z.literal('')),
});

export const payPayrollSchema = z.object({
  method: z.enum(['CASH', 'BKASH', 'NAGAD', 'ROCKET', 'BANK']),
});

// ============================================================
// USER MANAGEMENT & RBAC ASSIGNMENT SCHEMAS
// ============================================================

export const adminCreateUserSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name is required').max(150),
    accountType: z.enum(['STAFF', 'PARENT', 'STUDENT']).default('STAFF'),
    email: optionalEmail,
    phone: optionalPhone,
    password: z.string().min(6, 'Password must be at least 6 characters'),
    preferredLocale: z.enum(['en', 'bn']).default('en'),
    roleCodes: z.array(z.string().trim().min(2)).min(1, 'Select at least one role'),
    defaultRoleCode: z.string().trim().min(2).optional(),
    isActive: z.boolean().default(true),
  })
  .refine((d) => Boolean(d.email || d.phone), {
    message: 'Provide either an email address or a Bangladesh mobile number',
    path: ['phone'],
  });

export const adminUpdateUserSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name is required').max(150),
    accountType: z.enum(['STAFF', 'PARENT', 'STUDENT']),
    email: optionalEmail,
    phone: optionalPhone,
    preferredLocale: z.enum(['en', 'bn']).default('en'),
  })
  .refine((d) => Boolean(d.email || d.phone), {
    message: 'Provide either an email address or a Bangladesh mobile number',
    path: ['phone'],
  });

export const adminUpdateUserStatusSchema = z.object({
  isActive: z.boolean(),
});

export const adminResetPasswordSchema = z.object({
  newPassword: z.string().min(6, 'New password must be at least 6 characters').max(100),
});

export const adminUpdateUserRolesSchema = z.object({
  roleCodes: z.array(z.string().trim().min(2)).min(1, 'User must have at least one active role'),
  defaultRoleCode: z.string().trim().min(2),
});

const SCOPE_TYPE_VALUES = Object.values(SCOPE_TYPES) as [
  'ALL',
  'CAMPUS',
  'VERSION',
  'SHIFT',
  'ASSIGNED_SECTIONS',
  'ASSIGNED_SUBJECTS',
  'LINKED_CHILDREN',
  'SELF',
];

export const adminUpdateUserScopesSchema = z.object({
  roleId: z.string().trim().min(5),
  scopes: z.array(
    z.object({
      scopeType: z.enum(SCOPE_TYPE_VALUES),
      scopeRefId: z.string().trim().max(100).optional().nullable(),
    }),
  ),
});

export const adminUpdateUserOverridesSchema = z.object({
  overrides: z.array(
    z.object({
      permissionCode: z.string().trim().min(2),
      effect: z.enum(['ALLOW', 'DENY']),
      reason: z.string().trim().min(2, 'Provide a short reason').max(255),
      expiresAt: z.string().optional().nullable(),
    }),
  ),
});

export type AdminCreateUserInput = z.infer<typeof adminCreateUserSchema>;
export type AdminUpdateUserInput = z.infer<typeof adminUpdateUserSchema>;
export type AdminUpdateUserStatusInput = z.infer<typeof adminUpdateUserStatusSchema>;
export type AdminResetPasswordInput = z.infer<typeof adminResetPasswordSchema>;
export type AdminUpdateUserRolesInput = z.infer<typeof adminUpdateUserRolesSchema>;
export type AdminUpdateUserScopesInput = z.infer<typeof adminUpdateUserScopesSchema>;
export type AdminUpdateUserOverridesInput = z.infer<typeof adminUpdateUserOverridesSchema>;

export type StudentPinLoginInput = z.infer<typeof studentPinLoginSchema>;
export type RegisterUserInput = z.infer<typeof registerUserSchema>;
export type ParentClaimRegisterInput = z.infer<typeof parentClaimRegisterSchema>;
export type ParentChildInfoRegisterInput = z.infer<typeof parentChildInfoRegisterSchema>;
export type SwitchRoleInput = z.infer<typeof switchRoleSchema>;
export type ReviewParentLinkInput = z.infer<typeof reviewParentLinkSchema>;
export type UpdateStudentPortalControlInput = z.infer<typeof updateStudentPortalControlSchema>;
export type CreateRoleInput = z.infer<typeof createRoleSchema>;
export type UpdateRolePermissionsInput = z.infer<typeof updateRolePermissionsSchema>;
