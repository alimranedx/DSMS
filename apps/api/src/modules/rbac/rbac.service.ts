import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  AdminCreateUserInput,
  AdminUpdateUserInput,
  AdminUpdateUserOverridesInput,
  AdminUpdateUserRolesInput,
  AdminUpdateUserScopesInput,
  CreateRoleInput,
  MenuTreeNode,
  ReviewParentLinkInput,
  RoleSummary,
  ScopeType,
  UserScopeDTO,
} from '@ais/shared';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import type { RequestUser } from '../../common/decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import {
  CACHE_TTL_7_DAYS_MS,
  MemoryCacheService,
} from '../../common/cache/memory-cache.service';

@Injectable()
export class RbacService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly cache: MemoryCacheService,
  ) {}

  async resolveUserAccess(
    userId: string,
    preferredRoleCode?: string,
    includeMenu = true,
    knownPermissionVersion?: number,
  ) {
    const pv =
      knownPermissionVersion ??
      (
        await this.prisma.user.findUnique({
          where: { id: userId },
          select: { permissionVersion: true },
        })
      )?.permissionVersion ??
      1;
    const cacheKey = `rbac:access:${userId}:${preferredRoleCode ?? 'DEFAULT'}:v${pv}:${includeMenu ? 'm' : 'nom'}`;

    return this.cache.getOrSet(cacheKey, CACHE_TTL_7_DAYS_MS, async () => {
      const userRoles = await this.prisma.userRole.findMany({
        where: { userId, role: { isActive: true } },
        include: {
          role: {
            include: {
              rolePermissions: {
                include: { permission: true },
              },
            },
          },
        },
        orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }],
      });

      if (userRoles.length === 0) {
        throw new NotFoundException('No active role assigned to this user');
      }

      const availableRoles: RoleSummary[] = userRoles.map((ur) => ({
        code: ur.role.code,
        nameEn: ur.role.nameEn,
        nameBn: ur.role.nameBn,
        defaultDashboard: ur.role.defaultDashboard,
      }));

      const selected =
        (preferredRoleCode && userRoles.find((ur) => ur.role.code === preferredRoleCode)) ||
        userRoles.find((ur) => ur.isDefault) ||
        userRoles[0];

      const permSet = new Set<string>(
        selected.role.rolePermissions.map((rp) => rp.permission.code),
      );

      // Apply active user-level ALLOW / DENY overrides
      const now = new Date();
      const overrides = await this.prisma.userPermissionOverride.findMany({
        where: {
          userId,
          OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
        },
        include: { permission: true },
      });

      for (const ov of overrides) {
        if (ov.effect === 'ALLOW') permSet.add(ov.permission.code);
        if (ov.effect === 'DENY') permSet.delete(ov.permission.code);
      }

      // Load scopes for the active role
      const rawScopes = await this.prisma.userScope.findMany({
        where: { userId, roleId: selected.role.id },
      });

      const scopes: UserScopeDTO[] = rawScopes.map((s) => ({
        scopeType: s.scopeType as ScopeType,
        scopeRefId: s.scopeRefId,
        roleCode: selected.role.code,
      }));

      const effectivePermissions = Array.from(permSet).sort();
      const menuTree = includeMenu
        ? await this.buildMenuTree(effectivePermissions, selected.role.code)
        : [];

      return {
        activeRole: {
          code: selected.role.code,
          nameEn: selected.role.nameEn,
          nameBn: selected.role.nameBn,
          defaultDashboard: selected.role.defaultDashboard,
        },
        availableRoles,
        effectivePermissions,
        scopes,
        menuTree,
        defaultDashboard: selected.role.defaultDashboard,
      };
    });
  }

  async buildMenuTree(effectivePermissions: string[], activeRoleCode: string): Promise<MenuTreeNode[]> {
    const permSet = new Set(effectivePermissions);
    const isSuperAdmin = activeRoleCode === 'SUPER_ADMIN';

    const allMenus = await this.cache.getOrSet('menus:active', CACHE_TTL_7_DAYS_MS, () =>
      this.prisma.menu.findMany({
        where: { isActive: true },
        orderBy: [{ sortOrder: 'asc' }, { labelEn: 'asc' }],
      }),
    );

    const canSee = (code: string, requiredPermission: string | null) => {
      // Keep role-exclusive dashboards out of SUPER_ADMIN's sidebar clutter
      if (
        isSuperAdmin &&
        ['DASH_PARENT', 'PARENT_CONTROL', 'DASH_STUDENT', 'DASH_TEACHER'].includes(code)
      ) {
        return false;
      }
      // Keep Parent sidebar focused on their dedicated live workspace
      if (
        activeRoleCode === 'PARENT' &&
        ['GRP_STUDENTS', 'ERP_STUDENTS', 'ERP_FEES', 'B2_DOCS'].includes(code)
      ) {
        return false;
      }
      if (!requiredPermission) return true;
      if (isSuperAdmin) return true;
      return permSet.has(requiredPermission);
    };

    const byParent = new Map<string | null, typeof allMenus>();
    for (const menu of allMenus) {
      const key = menu.parentId ?? null;
      const list = byParent.get(key) ?? [];
      list.push(menu);
      byParent.set(key, list);
    }

    const buildLevel = (parentId: string | null): MenuTreeNode[] => {
      const rows = byParent.get(parentId) ?? [];
      const result: MenuTreeNode[] = [];

      for (const row of rows) {
        const children = buildLevel(row.id);
        const visibleSelf = canSee(row.code, row.requiredPermission);

        // Include leaf if permitted; include group if permitted and has either route or visible children
        if (visibleSelf && (row.route || children.length > 0)) {
          result.push({
            id: row.id,
            code: row.code,
            labelEn: row.labelEn,
            labelBn: row.labelBn,
            route: row.route,
            icon: row.icon,
            sortOrder: row.sortOrder,
            requiredPermission: row.requiredPermission,
            children,
          });
        }
      }
      return result;
    };

    return buildLevel(null);
  }

  async listRoles() {
    return this.cache.getOrSet('rbac:roles', CACHE_TTL_7_DAYS_MS, () =>
      this.prisma.role.findMany({
        include: {
          rolePermissions: { include: { permission: true } },
          _count: { select: { userRoles: true } },
        },
        orderBy: [{ isSystem: 'desc' }, { nameEn: 'asc' }],
      }),
    );
  }

  async listPermissions() {
    return this.cache.getOrSet('rbac:permissions', CACHE_TTL_7_DAYS_MS, () =>
      this.prisma.permission.findMany({
        orderBy: [{ module: 'asc' }, { code: 'asc' }],
      }),
    );
  }

  async createRole(input: CreateRoleInput, actorUserId: string) {
    const existing = await this.prisma.role.findUnique({ where: { code: input.code } });
    if (existing) throw new ConflictException(`Role code ${input.code} already exists`);

    const perms = await this.prisma.permission.findMany({
      where: { code: { in: input.permissionCodes } },
    });

    const role = await this.prisma.role.create({
      data: {
        code: input.code,
        nameEn: input.nameEn,
        nameBn: input.nameBn,
        description: input.description ?? null,
        defaultDashboard: input.defaultDashboard,
        isSystem: false,
        rolePermissions: {
          create: perms.map((p) => ({ permissionId: p.id })),
        },
      },
      include: { rolePermissions: { include: { permission: true } } },
    });

    await this.audit.log({
      actorUserId,
      action: 'RBAC_ROLE_CREATED',
      targetType: 'Role',
      targetId: role.id,
      afterJson: { code: role.code, permissions: perms.map((p) => p.code) },
    });

    await this.cache.del('rbac:roles');
    return role;
  }

  async updateRolePermissions(roleId: string, permissionCodes: string[], actorUserId: string) {
    const role = await this.prisma.role.findUnique({
      where: { id: roleId },
      include: { rolePermissions: { include: { permission: true } } },
    });
    if (!role) throw new NotFoundException('Role not found');
    if (role.code === 'SUPER_ADMIN') {
      throw new ForbiddenException('SUPER_ADMIN / Owner permissions are permanently locked and cannot be modified');
    }

    const beforeCodes = role.rolePermissions.map((rp) => rp.permission.code);
    const perms = await this.prisma.permission.findMany({
      where: { code: { in: permissionCodes } },
    });

    await this.prisma.$transaction(async (tx) => {
      await tx.rolePermission.deleteMany({ where: { roleId } });
      if (perms.length > 0) {
        await tx.rolePermission.createMany({
          data: perms.map((p) => ({ roleId, permissionId: p.id })),
        });
      }

      // Bump permissionVersion for all users holding this role so changes apply immediately
      const affected = await tx.userRole.findMany({
        where: { roleId },
        select: { userId: true },
      });
      if (affected.length > 0) {
        await tx.user.updateMany({
          where: { id: { in: affected.map((a) => a.userId) } },
          data: { permissionVersion: { increment: 1 } },
        });
      }
    });

    await this.audit.log({
      actorUserId,
      action: 'RBAC_ROLE_PERMISSIONS_UPDATED',
      targetType: 'Role',
      targetId: roleId,
      beforeJson: beforeCodes,
      afterJson: perms.map((p) => p.code),
    });

    await Promise.all([
      this.cache.del('rbac:roles'),
      this.cache.delByPrefix('rbac:access:'),
    ]);
    return this.prisma.role.findUnique({
      where: { id: roleId },
      include: { rolePermissions: { include: { permission: true } } },
    });
  }

  async listParentLinkRequests(status?: 'PENDING' | 'APPROVED' | 'REJECTED') {
    return this.prisma.parentLinkRequest.findMany({
      where: status ? { status } : undefined,
      include: {
        guardian: {
          include: { user: { select: { id: true, fullName: true, phone: true, email: true } } },
        },
        student: {
          select: {
            id: true,
            studentCode: true,
            nameEn: true,
            nameBn: true,
            dateOfBirth: true,
            enrollments: {
              take: 1,
              orderBy: { enrolledAt: 'desc' },
              include: { classLevel: true, version: true, section: true },
            },
          },
        },
      },
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
    });
  }

  async reviewParentLinkRequest(
    requestId: string,
    input: ReviewParentLinkInput,
    actorUserId: string,
  ) {
    const req = await this.prisma.parentLinkRequest.findUnique({
      where: { id: requestId },
    });
    if (!req) throw new NotFoundException('Parent link request not found');
    if (req.status !== 'PENDING') {
      throw new BadRequestException('This request has already been reviewed');
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const saved = await tx.parentLinkRequest.update({
        where: { id: requestId },
        data: {
          status: input.decision,
          reviewNote: input.note ?? null,
          reviewedBy: actorUserId,
          reviewedAt: new Date(),
        },
      });

      if (input.decision === 'APPROVED') {
        if (!req.studentId) {
          throw new BadRequestException('Cannot approve request without a matched student record');
        }
        await tx.studentGuardian.upsert({
          where: {
            studentId_guardianId: { studentId: req.studentId, guardianId: req.guardianId },
          },
          update: {
            relation: req.relation,
            isAuthorizedPickup: input.isAuthorizedPickup ?? true,
            canViewResults: input.canViewResults ?? true,
            canPayFees: input.canPayFees ?? true,
            canApplyLeave: input.canApplyLeave ?? true,
            canManageStudentLogin: input.canManageStudentLogin ?? false,
          },
          create: {
            studentId: req.studentId,
            guardianId: req.guardianId,
            relation: req.relation,
            isAuthorizedPickup: input.isAuthorizedPickup ?? true,
            canViewResults: input.canViewResults ?? true,
            canPayFees: input.canPayFees ?? true,
            canApplyLeave: input.canApplyLeave ?? true,
            canManageStudentLogin: input.canManageStudentLogin ?? false,
          },
        });
      }

      return saved;
    });

    await this.audit.log({
      actorUserId,
      action: `PARENT_LINK_${input.decision}`,
      targetType: 'ParentLinkRequest',
      targetId: requestId,
      afterJson: { decision: input.decision, studentId: req.studentId, guardianId: req.guardianId },
    });

    return updated;
  }

  async generateClaimCode(studentId: string, actorUserId: string, expiresInDays = 30) {
    const student = await this.prisma.student.findUnique({ where: { id: studentId } });
    if (!student) throw new NotFoundException('Student not found');

    // Readable, typo-safe uppercase code e.g. AIS-7K4M-92
    const partA = crypto.randomBytes(2).toString('hex').toUpperCase();
    const partB = crypto.randomBytes(2).toString('hex').toUpperCase();
    const plainCode = `AIS-${partA}-${partB}`;
    const codeHash = crypto.createHash('sha256').update(plainCode).digest('hex');
    const hint = `AIS-****-${partB.slice(-2)}`;
    const expiresAt = new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000);

    const record = await this.prisma.parentClaimCode.create({
      data: {
        studentId,
        codeHash,
        hint,
        expiresAt,
        createdBy: actorUserId,
      },
    });

    await this.audit.log({
      actorUserId,
      action: 'PARENT_CLAIM_CODE_GENERATED',
      targetType: 'Student',
      targetId: studentId,
      afterJson: { claimCodeId: record.id, hint, expiresAt },
    });

    // Return plainCode ONCE to print on admission receipt
    return {
      id: record.id,
      studentCode: student.studentCode,
      claimCode: plainCode,
      hint,
      expiresAt,
    };
  }

  async listAuditLogs(limit = 50) {
    return this.prisma.auditLog.findMany({
      take: Math.min(limit, 200),
      orderBy: { createdAt: 'desc' },
      include: {
        actor: { select: { id: true, fullName: true, email: true, phone: true } },
      },
    });
  }

  // ============================================================
  // USER MANAGEMENT & RBAC ROLE / SCOPE / OVERRIDE ASSIGNMENT
  // ============================================================

  private isActorSuperAdmin(actor: RequestUser) {
    return actor.activeRoleCode === 'SUPER_ADMIN';
  }

  private async getUserWithRolesOrThrow(userId: string) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId, deletedAt: null },
      select: {
        id: true,
        campusId: true,
        accountType: true,
        fullName: true,
        email: true,
        phone: true,
        preferredLocale: true,
        isActive: true,
        permissionVersion: true,
        lastLoginAt: true,
        createdAt: true,
        updatedAt: true,
        userRoles: {
          include: {
            role: { select: { id: true, code: true, nameEn: true, nameBn: true, isSystem: true } },
          },
          orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }],
        },
        userScopes: {
          include: {
            role: { select: { id: true, code: true, nameEn: true, nameBn: true } },
          },
          orderBy: { createdAt: 'asc' },
        },
        permissionOverrides: {
          include: {
            permission: { select: { id: true, code: true, module: true, description: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  private userHoldsSuperAdmin(user: { userRoles: Array<{ role: { code: string } }> }) {
    return user.userRoles.some((ur) => ur.role.code === 'SUPER_ADMIN');
  }

  async listUsers(params: {
    search?: string;
    accountType?: 'STAFF' | 'PARENT' | 'STUDENT';
    roleCode?: string;
    status?: 'active' | 'inactive';
  }) {
    const q = params.search?.trim();
    const where: any = { deletedAt: null };
    if (params.accountType) where.accountType = params.accountType;
    if (params.status === 'active') where.isActive = true;
    if (params.status === 'inactive') where.isActive = false;
    if (params.roleCode) {
      where.userRoles = { some: { role: { code: params.roleCode } } };
    }
    if (q) {
      where.OR = [
        { fullName: { contains: q } },
        { email: { contains: q } },
        { phone: { contains: q } },
      ];
    }

    return this.prisma.user.findMany({
      where,
      select: {
        id: true,
        accountType: true,
        fullName: true,
        email: true,
        phone: true,
        preferredLocale: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
        userRoles: {
          include: {
            role: { select: { id: true, code: true, nameEn: true, nameBn: true } },
          },
          orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }],
        },
        _count: {
          select: { userScopes: true, permissionOverrides: true },
        },
      },
      orderBy: [{ isActive: 'desc' }, { fullName: 'asc' }],
    });
  }

  async getUserById(userId: string) {
    return this.getUserWithRolesOrThrow(userId);
  }

  async getScopeOptions() {
    return this.cache.getOrSet('rbac:scope-options', CACHE_TTL_7_DAYS_MS, async () => {
      const [campuses, versions, shifts, sections, subjects] = await Promise.all([
        this.prisma.campus.findMany({ select: { id: true, nameEn: true, nameBn: true }, orderBy: { nameEn: 'asc' } }),
        this.prisma.academicVersion.findMany({ select: { id: true, code: true, nameEn: true, nameBn: true }, orderBy: { nameEn: 'asc' } }),
        this.prisma.shift.findMany({ select: { id: true, code: true, nameEn: true, nameBn: true }, orderBy: { nameEn: 'asc' } }),
        this.prisma.section.findMany({
          select: {
            id: true,
            name: true,
            classLevel: { select: { nameEn: true, nameBn: true } },
            version: { select: { code: true } },
          },
          orderBy: [{ classLevel: { sortOrder: 'asc' } }, { name: 'asc' }],
        }),
        this.prisma.subject.findMany({ select: { id: true, code: true, nameEn: true, nameBn: true }, orderBy: { nameEn: 'asc' } }),
      ]);
      return { campuses, versions, shifts, sections, subjects };
    });
  }

  private async assertUniqueUserContact(email: string | null, phone: string | null, excludeUserId?: string) {
    if (email) {
      const dupEmail = await this.prisma.user.findFirst({
        where: { email, ...(excludeUserId ? { id: { not: excludeUserId } } : {}) },
        select: { id: true },
      });
      if (dupEmail) throw new ConflictException(`Email "${email}" is already registered to another account.`);
    }
    if (phone) {
      const dupPhone = await this.prisma.user.findFirst({
        where: { phone, ...(excludeUserId ? { id: { not: excludeUserId } } : {}) },
        select: { id: true },
      });
      if (dupPhone) throw new ConflictException(`Phone number "${phone}" is already registered to another account.`);
    }
  }

  async createUser(input: AdminCreateUserInput, actor: RequestUser) {
    const email = input.email?.trim().toLowerCase() || null;
    const phone = input.phone?.trim() || null;
    const uniqueRoleCodes = Array.from(new Set(input.roleCodes));

    if (uniqueRoleCodes.includes('SUPER_ADMIN') && !this.isActorSuperAdmin(actor)) {
      throw new ForbiddenException('Only a Super Admin / Owner can assign the SUPER_ADMIN role.');
    }

    await this.assertUniqueUserContact(email, phone);

    const roles = await this.prisma.role.findMany({
      where: { code: { in: uniqueRoleCodes }, isActive: true },
    });
    if (roles.length !== uniqueRoleCodes.length) {
      throw new BadRequestException('One or more selected roles are invalid or inactive.');
    }

    const defaultCode =
      input.defaultRoleCode && uniqueRoleCodes.includes(input.defaultRoleCode)
        ? input.defaultRoleCode
        : uniqueRoleCodes[0];

    const campus = await this.prisma.campus.findFirst({ select: { id: true } });
    const passwordHash = await bcrypt.hash(input.password, 10);

    const created = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          campusId: campus?.id ?? null,
          accountType: input.accountType,
          fullName: input.fullName,
          email,
          phone,
          passwordHash,
          preferredLocale: input.preferredLocale,
          isActive: input.isActive,
        },
        select: { id: true },
      });

      await tx.userRole.createMany({
        data: roles.map((r) => ({
          userId: user.id,
          roleId: r.id,
          isDefault: r.code === defaultCode,
          assignedBy: actor.userId,
        })),
      });

      return user;
    });

    await this.audit.log({
      actorUserId: actor.userId,
      action: 'USER_CREATED',
      targetType: 'User',
      targetId: created.id,
      afterJson: {
        fullName: input.fullName,
        accountType: input.accountType,
        email,
        phone,
        roles: uniqueRoleCodes,
        defaultRoleCode: defaultCode,
      },
    });

    return this.getUserWithRolesOrThrow(created.id);
  }

  async updateUser(userId: string, input: AdminUpdateUserInput, actor: RequestUser) {
    const existing = await this.getUserWithRolesOrThrow(userId);
    if (this.userHoldsSuperAdmin(existing) && !this.isActorSuperAdmin(actor)) {
      throw new ForbiddenException('Only a Super Admin / Owner can edit a SUPER_ADMIN account.');
    }

    const email = input.email?.trim().toLowerCase() || null;
    const phone = input.phone?.trim() || null;
    await this.assertUniqueUserContact(email, phone, userId);

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        fullName: input.fullName,
        accountType: input.accountType,
        email,
        phone,
        preferredLocale: input.preferredLocale,
      },
    });

    await this.audit.log({
      actorUserId: actor.userId,
      action: 'USER_UPDATED',
      targetType: 'User',
      targetId: userId,
      beforeJson: {
        fullName: existing.fullName,
        accountType: existing.accountType,
        email: existing.email,
        phone: existing.phone,
        preferredLocale: existing.preferredLocale,
      },
      afterJson: {
        fullName: input.fullName,
        accountType: input.accountType,
        email,
        phone,
        preferredLocale: input.preferredLocale,
      },
    });

    return this.getUserWithRolesOrThrow(userId);
  }

  async updateUserStatus(userId: string, isActive: boolean, actor: RequestUser) {
    const existing = await this.getUserWithRolesOrThrow(userId);
    if (this.userHoldsSuperAdmin(existing) && !this.isActorSuperAdmin(actor)) {
      throw new ForbiddenException('Only a Super Admin / Owner can change a SUPER_ADMIN account status.');
    }
    if (!isActive && userId === actor.userId) {
      throw new BadRequestException('You cannot deactivate your own account.');
    }
    if (!isActive && this.userHoldsSuperAdmin(existing)) {
      const otherAdmins = await this.prisma.userRole.count({
        where: {
          role: { code: 'SUPER_ADMIN' },
          userId: { not: userId },
          user: { isActive: true, deletedAt: null },
        },
      });
      if (otherAdmins === 0) {
        throw new ConflictException('Cannot deactivate the last active Super Admin / Owner account.');
      }
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: { isActive, permissionVersion: { increment: 1 } },
      });
      if (!isActive) {
        await tx.refreshToken.updateMany({
          where: { userId, revokedAt: null },
          data: { revokedAt: new Date() },
        });
      }
    });

    await this.audit.log({
      actorUserId: actor.userId,
      action: 'USER_STATUS_CHANGED',
      targetType: 'User',
      targetId: userId,
      beforeJson: { isActive: existing.isActive },
      afterJson: { isActive },
    });

    await this.cache.delByPrefix(`rbac:access:${userId}:`);
    return this.getUserWithRolesOrThrow(userId);
  }

  async resetUserPassword(userId: string, newPassword: string, actor: RequestUser) {
    const existing = await this.getUserWithRolesOrThrow(userId);
    if (this.userHoldsSuperAdmin(existing) && !this.isActorSuperAdmin(actor)) {
      throw new ForbiddenException('Only a Super Admin / Owner can reset a SUPER_ADMIN password.');
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: { passwordHash, permissionVersion: { increment: 1 } },
      });
      await tx.refreshToken.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    });

    await this.audit.log({
      actorUserId: actor.userId,
      action: 'USER_PASSWORD_RESET',
      targetType: 'User',
      targetId: userId,
      afterJson: { resetBy: actor.userId },
    });

    return { ok: true, message: 'Password updated and existing sessions revoked.' };
  }

  async updateUserRoles(userId: string, input: AdminUpdateUserRolesInput, actor: RequestUser) {
    const existing = await this.getUserWithRolesOrThrow(userId);
    const currentCodes = existing.userRoles.map((ur) => ur.role.code);
    const nextCodes = Array.from(new Set(input.roleCodes));

    const touchingSuperAdmin =
      currentCodes.includes('SUPER_ADMIN') !== nextCodes.includes('SUPER_ADMIN');
    if (touchingSuperAdmin && !this.isActorSuperAdmin(actor)) {
      throw new ForbiddenException('Only a Super Admin / Owner can assign or remove the SUPER_ADMIN role.');
    }
    if (userId === actor.userId && currentCodes.includes('SUPER_ADMIN') && !nextCodes.includes('SUPER_ADMIN')) {
      throw new BadRequestException('You cannot remove the SUPER_ADMIN role from your own account.');
    }
    if (!nextCodes.includes(input.defaultRoleCode)) {
      throw new BadRequestException('Default role must be one of the assigned roles.');
    }

    const roles = await this.prisma.role.findMany({
      where: { code: { in: nextCodes }, isActive: true },
    });
    if (roles.length !== nextCodes.length) {
      throw new BadRequestException('One or more selected roles are invalid or inactive.');
    }

    const nextRoleIds = roles.map((r) => r.id);

    await this.prisma.$transaction(async (tx) => {
      await tx.userRole.deleteMany({ where: { userId } });
      await tx.userRole.createMany({
        data: roles.map((r) => ({
          userId,
          roleId: r.id,
          isDefault: r.code === input.defaultRoleCode,
          assignedBy: actor.userId,
        })),
      });
      await tx.userScope.deleteMany({
        where: { userId, roleId: { notIn: nextRoleIds } },
      });
      await tx.user.update({
        where: { id: userId },
        data: { permissionVersion: { increment: 1 } },
      });
    });

    await this.audit.log({
      actorUserId: actor.userId,
      action: 'USER_ROLES_UPDATED',
      targetType: 'User',
      targetId: userId,
      beforeJson: { roles: currentCodes },
      afterJson: { roles: nextCodes, defaultRoleCode: input.defaultRoleCode },
    });

    await Promise.all([
      this.cache.del('rbac:roles'),
      this.cache.delByPrefix(`rbac:access:${userId}:`),
    ]);
    return this.getUserWithRolesOrThrow(userId);
  }

  async updateUserScopes(userId: string, input: AdminUpdateUserScopesInput, actor: RequestUser) {
    const existing = await this.getUserWithRolesOrThrow(userId);
    if (this.userHoldsSuperAdmin(existing) && !this.isActorSuperAdmin(actor)) {
      throw new ForbiddenException('Only a Super Admin / Owner can edit scopes on a SUPER_ADMIN account.');
    }
    const hasRole = existing.userRoles.some((ur) => ur.roleId === input.roleId);
    if (!hasRole) {
      throw new BadRequestException('User does not hold the selected role.');
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.userScope.deleteMany({ where: { userId, roleId: input.roleId } });
      if (input.scopes.length > 0) {
        await tx.userScope.createMany({
          data: input.scopes.map((s) => ({
            userId,
            roleId: input.roleId,
            scopeType: s.scopeType as ScopeType,
            scopeRefId: s.scopeRefId?.trim() || null,
          })),
        });
      }
      await tx.user.update({
        where: { id: userId },
        data: { permissionVersion: { increment: 1 } },
      });
    });

    await this.audit.log({
      actorUserId: actor.userId,
      action: 'USER_SCOPES_UPDATED',
      targetType: 'User',
      targetId: userId,
      afterJson: { roleId: input.roleId, scopes: input.scopes },
    });

    await this.cache.delByPrefix(`rbac:access:${userId}:`);
    return this.getUserWithRolesOrThrow(userId);
  }

  async updateUserOverrides(userId: string, input: AdminUpdateUserOverridesInput, actor: RequestUser) {
    const existing = await this.getUserWithRolesOrThrow(userId);
    if (this.userHoldsSuperAdmin(existing)) {
      throw new ForbiddenException('SUPER_ADMIN / Owner permissions are permanently locked; overrides are not allowed.');
    }

    const codes = input.overrides.map((o) => o.permissionCode);
    if (new Set(codes).size !== codes.length) {
      throw new BadRequestException('Duplicate permission override detected in request.');
    }

    const perms = await this.prisma.permission.findMany({
      where: { code: { in: codes } },
    });
    const permByCode = new Map(perms.map((p) => [p.code, p.id]));
    if (permByCode.size !== codes.length) {
      throw new BadRequestException('One or more permission codes are invalid.');
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.userPermissionOverride.deleteMany({ where: { userId } });
      if (input.overrides.length > 0) {
        await tx.userPermissionOverride.createMany({
          data: input.overrides.map((o) => ({
            userId,
            permissionId: permByCode.get(o.permissionCode)!,
            effect: o.effect,
            reason: o.reason.trim(),
            expiresAt: o.expiresAt ? new Date(o.expiresAt) : null,
            createdBy: actor.userId,
          })),
        });
      }
      await tx.user.update({
        where: { id: userId },
        data: { permissionVersion: { increment: 1 } },
      });
    });

    await this.audit.log({
      actorUserId: actor.userId,
      action: 'USER_PERMISSION_OVERRIDES_UPDATED',
      targetType: 'User',
      targetId: userId,
      afterJson: { overrides: input.overrides },
    });

    await this.cache.delByPrefix(`rbac:access:${userId}:`);
    return this.getUserWithRolesOrThrow(userId);
  }
}
