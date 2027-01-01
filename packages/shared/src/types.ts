import type { Locale, ScopeType, StudentPortalModule } from './constants';

export interface RoleSummary {
  code: string;
  nameEn: string;
  nameBn: string;
  defaultDashboard: string;
}

export interface UserScopeDTO {
  scopeType: ScopeType;
  scopeRefId: string | null;
  roleCode: string;
}

export interface MenuTreeNode {
  id: string;
  code: string;
  labelEn: string;
  labelBn: string;
  route: string | null;
  icon: string | null;
  sortOrder: number;
  requiredPermission: string | null;
  children: MenuTreeNode[];
}

export interface LinkedChildSummary {
  studentId: string;
  studentCode: string;
  nameEn: string;
  nameBn: string;
  photoUrl?: string | null;
  version: string;
  classNameEn: string;
  classNameBn: string;
  sectionName: string;
  rollNumber: number | null;
  relation: string;
  canManageStudentLogin: boolean;
  portalControl: {
    isLoginEnabled: boolean;
    allowedModules: StudentPortalModule[];
    lastLoginAt: string | null;
  } | null;
}

export interface AuthMeResponse {
  user: {
    id: string;
    fullName: string;
    email: string | null;
    phone: string | null;
    photoUrl?: string | null;
    preferredLocale: Locale;
    accountType: 'STAFF' | 'PARENT' | 'STUDENT';
    permissionVersion: number;
  };
  activeRole: RoleSummary;
  availableRoles: RoleSummary[];
  effectivePermissions: string[];
  scopes: UserScopeDTO[];
  menuTree: MenuTreeNode[];
  defaultDashboard: string;
  linkedChildren?: LinkedChildSummary[];
}

export interface AuthTokenResponse {
  accessToken: string;
  refreshToken: string;
  me: AuthMeResponse;
}

export interface ApiErrorResponse {
  statusCode: number;
  message: string | string[];
  error?: string;
}

export interface StaffProfileDTO {
  employeeCode: string | null;
  designation: string | null;
  department: string | null;
  joiningDate: string | null;
  qualification: string | null;
  nid: string | null;
  bloodGroup: string | null;
  emergencyContact: string | null;
  presentAddress: string | null;
  permanentAddress: string | null;
  signatureUrl: string | null;
  bio: string | null;
}

export interface GuardianProfileDTO {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
  nid: string | null;
  occupation: string | null;
  photoUrl: string | null;
  bloodGroup: string | null;
  emergencyPhone: string | null;
  address: string | null;
  children: Array<{
    studentId: string;
    studentCode: string;
    nameEn: string;
    nameBn: string;
    photoUrl: string | null;
    relation: string;
    classNameEn: string;
    classNameBn: string;
    sectionName: string;
    rollNumber: number | null;
    authorizedPickups: Array<{
      id: string;
      fullName: string;
      relation: string;
      phone: string;
      photoUrl: string | null;
      qrToken: string;
    }>;
  }>;
}

export interface StudentProfileDTO {
  id: string;
  studentCode: string;
  nameEn: string;
  nameBn: string;
  gender: string;
  dateOfBirth: string;
  brn: string | null;
  bloodGroup: string | null;
  religion: string | null;
  photoUrl: string | null;
  medicalNotes: string | null;
  presentAddress: string | null;
  permanentAddress: string | null;
  admissionDate: string;
  enrollment: {
    versionCode: string;
    versionNameEn: string;
    versionNameBn: string;
    shiftNameEn: string;
    classNameEn: string;
    classNameBn: string;
    sectionName: string;
    rollNumber: number | null;
    academicYear: string;
  } | null;
  guardians: Array<{
    fullName: string;
    relation: string;
    phone: string;
    photoUrl: string | null;
  }>;
}

export interface ProfileResponse {
  user: {
    id: string;
    fullName: string;
    email: string | null;
    phone: string | null;
    photoUrl: string | null;
    gender: string | null;
    dateOfBirth: string | null;
    bloodGroup: string | null;
    emergencyPhone: string | null;
    presentAddress: string | null;
    preferredLocale: Locale;
    accountType: 'STAFF' | 'PARENT' | 'STUDENT';
    lastLoginAt: string | null;
  };
  roles: RoleSummary[];
  activeRole: RoleSummary;
  staffProfile: StaffProfileDTO | null;
  teacherAssignments: Array<{
    sectionName: string;
    classNameEn: string;
    classNameBn: string;
    versionCode: string;
    subjectNameEn: string | null;
    subjectNameBn: string | null;
    isClassTeacher: boolean;
  }>;
  guardianProfile: GuardianProfileDTO | null;
  studentProfile: StudentProfileDTO | null;
}
