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
