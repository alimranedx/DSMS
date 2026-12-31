import { z } from 'zod';
import { GUARDIAN_RELATIONS, STUDENT_PORTAL_MODULES } from './constants';

/** Bangladesh mobile number format: 01[3-9]XXXXXXXX (11 digits) */
export const bdPhoneSchema = z
  .string()
  .trim()
  .regex(/^01[3-9]\d{8}$/, 'Must be a valid 11-digit Bangladesh mobile number (01XXXXXXXXX)');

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

export type LoginInput = z.infer<typeof loginSchema>;
export type StudentPinLoginInput = z.infer<typeof studentPinLoginSchema>;
export type RegisterUserInput = z.infer<typeof registerUserSchema>;
export type ParentClaimRegisterInput = z.infer<typeof parentClaimRegisterSchema>;
export type ParentChildInfoRegisterInput = z.infer<typeof parentChildInfoRegisterSchema>;
export type SwitchRoleInput = z.infer<typeof switchRoleSchema>;
export type ReviewParentLinkInput = z.infer<typeof reviewParentLinkSchema>;
export type UpdateStudentPortalControlInput = z.infer<typeof updateStudentPortalControlSchema>;
export type CreateRoleInput = z.infer<typeof createRoleSchema>;
export type UpdateRolePermissionsInput = z.infer<typeof updateRolePermissionsSchema>;
