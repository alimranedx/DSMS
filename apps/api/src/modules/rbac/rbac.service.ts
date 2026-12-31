import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  CreateRoleInput,
  MenuTreeNode,
  ReviewParentLinkInput,
  RoleSummary,
  ScopeType,
  UserScopeDTO,
} from '@ais/shared';
import crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class RbacService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async resolveUserAccess(userId: string, preferredRoleCode?: string) {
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
    const menuTree = await this.buildMenuTree(effectivePermissions, selected.role.code);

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
  }

  async buildMenuTree(effectivePermissions: string[], activeRoleCode: string): Promise<MenuTreeNode[]> {
    const permSet = new Set(effectivePermissions);
    const isSuperAdmin = activeRoleCode === 'SUPER_ADMIN';

    const allMenus = await this.prisma.menu.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { labelEn: 'asc' }],
    });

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
    return this.prisma.role.findMany({
      include: {
        rolePermissions: { include: { permission: true } },
        _count: { select: { userRoles: true } },
      },
      orderBy: [{ isSystem: 'desc' }, { nameEn: 'asc' }],
    });
  }

  async listPermissions() {
    return this.prisma.permission.findMany({
      orderBy: [{ module: 'asc' }, { code: 'asc' }],
    });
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
}
