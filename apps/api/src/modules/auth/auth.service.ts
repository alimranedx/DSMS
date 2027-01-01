import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import type {
  AuthMeResponse,
  AuthTokenResponse,
  LinkedChildSummary,
  LoginInput,
  ParentChildInfoRegisterInput,
  ParentClaimRegisterInput,
  RegisterUserInput,
  StudentPinLoginInput,
  StudentPortalModule,
} from '@ais/shared';
import { PrismaService } from '../prisma/prisma.service';
import { getJwtAccessSecret } from '../../common/config/security.config';
import { RbacService } from '../rbac/rbac.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly rbacService: RbacService,
    private readonly audit: AuditService,
  ) {}

  async login(input: LoginInput, ipAddress?: string, userAgent?: string): Promise<AuthTokenResponse> {
    const identifier = input.identifier.trim();
    const user = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: identifier.toLowerCase() }, { phone: identifier }],
        deletedAt: null,
      },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid email/phone or password');
    }

    const ok = await bcrypt.compare(input.password, user.passwordHash);
    if (!ok) {
      throw new UnauthorizedException('Invalid email/phone or password');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    return this.issueSession(user.id, undefined, ipAddress, userAgent);
  }

  /**
   * General non-admin self-registration (email OR phone).
   * Assigns PARENT role by default — Admin/Staff roles are NEVER self-assignable.
   */
  async registerNonAdmin(
    input: RegisterUserInput,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<AuthTokenResponse> {
    const email = input.email?.trim().toLowerCase() || null;
    const phone = input.phone?.trim() || null;
    await this.ensureUniqueContact(email, phone);

    const parentRole = await this.prisma.role.findUnique({ where: { code: 'PARENT' } });
    if (!parentRole) {
      throw new BadRequestException('Default user role is not initialized. Run DB seed first.');
    }

    const campus = await this.prisma.campus.findFirst({ where: { isDefault: true } });
    const passwordHash = await bcrypt.hash(input.password, 10);

    const created = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          campusId: campus?.id ?? null,
          accountType: 'PARENT',
          fullName: input.fullName,
          email,
          phone,
          passwordHash,
          preferredLocale: input.preferredLocale,
        },
      });

      await tx.userRole.create({
        data: { userId: user.id, roleId: parentRole.id, isDefault: true },
      });

      await tx.userScope.create({
        data: { userId: user.id, roleId: parentRole.id, scopeType: 'LINKED_CHILDREN' },
      });

      await tx.guardian.create({
        data: {
          userId: user.id,
          fullName: input.fullName,
          phone: phone || '',
          email,
        },
      });

      return user;
    });

    await this.audit.log({
      actorUserId: created.id,
      action: 'USER_SELF_REGISTERED',
      targetType: 'User',
      targetId: created.id,
      afterJson: { email, phone, role: 'PARENT' },
      ipAddress,
    });

    return this.issueSession(created.id, 'PARENT', ipAddress, userAgent);
  }

  /** Parent registers with email/phone + one-time Admission Claim Code for instant verified linking */
  async registerParentWithClaimCode(
    input: ParentClaimRegisterInput,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<AuthTokenResponse> {
    const email = input.email?.trim().toLowerCase() || null;
    const phone = input.phone?.trim() || null;
    await this.ensureUniqueContact(email, phone);

    const codeHash = crypto
      .createHash('sha256')
      .update(input.claimCode.trim().toUpperCase())
      .digest('hex');

    const claim = await this.prisma.parentClaimCode.findUnique({ where: { codeHash } });
    if (!claim || claim.usedAt || claim.expiresAt < new Date()) {
      throw new BadRequestException('Invalid or expired admission claim code');
    }

    const parentRole = await this.prisma.role.findUnique({ where: { code: 'PARENT' } });
    if (!parentRole) {
      throw new BadRequestException('PARENT role missing. Run DB seed.');
    }

    const campus = await this.prisma.campus.findFirst({ where: { isDefault: true } });
    const passwordHash = await bcrypt.hash(input.password, 10);

    const created = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          campusId: campus?.id ?? null,
          accountType: 'PARENT',
          fullName: input.fullName,
          email,
          phone,
          passwordHash,
        },
      });

      await tx.userRole.create({
        data: { userId: user.id, roleId: parentRole.id, isDefault: true },
      });

      await tx.userScope.create({
        data: { userId: user.id, roleId: parentRole.id, scopeType: 'LINKED_CHILDREN' },
      });

      const guardian = await tx.guardian.create({
        data: { userId: user.id, fullName: input.fullName, phone: phone || '', email },
      });

      await tx.studentGuardian.create({
        data: {
          studentId: claim.studentId,
          guardianId: guardian.id,
          relation: input.relation,
          isPrimary: true,
          isAuthorizedPickup: true,
          canViewResults: true,
          canPayFees: true,
          canApplyLeave: true,
          canManageStudentLogin: true,
        },
      });

      await tx.parentClaimCode.update({
        where: { id: claim.id },
        data: { usedAt: new Date() },
      });

      return { user, guardian };
    });

    await this.audit.log({
      actorUserId: created.user.id,
      action: 'PARENT_REGISTERED_VIA_CLAIM_CODE',
      targetType: 'Student',
      targetId: claim.studentId,
      afterJson: { guardianId: created.guardian.id, email, phone },
      ipAddress,
    });

    return this.issueSession(created.user.id, 'PARENT', ipAddress, userAgent);
  }

  /**
   * Parent registers with child info (Student ID + DOB + optional BRN last 4).
   * Always goes to PENDING_ADMIN_APPROVAL queue to prevent unauthorized data leaks.
   */
  async registerParentWithChildInfo(
    input: ParentChildInfoRegisterInput,
    ipAddress?: string,
    userAgent?: string,
  ) {
    const email = input.email?.trim().toLowerCase() || null;
    const phone = input.phone?.trim() || null;
    await this.ensureUniqueContact(email, phone);

    const parentRole = await this.prisma.role.findUnique({ where: { code: 'PARENT' } });
    if (!parentRole) {
      throw new BadRequestException('PARENT role missing. Run DB seed.');
    }

    const campus = await this.prisma.campus.findFirst({ where: { isDefault: true } });
    const passwordHash = await bcrypt.hash(input.password, 10);
    const dob = new Date(`${input.studentDob}T00:00:00.000Z`);

    // Check silent match WITHOUT leaking whether Student ID exists
    const matchedStudent = await this.prisma.student.findUnique({
      where: { studentCode: input.studentCode.trim().toUpperCase() },
      select: { id: true, dateOfBirth: true, brn: true },
    });

    let autoMatched = false;
    let studentId: string | null = null;
    if (matchedStudent) {
      const sameDob =
        matchedStudent.dateOfBirth.toISOString().slice(0, 10) === input.studentDob;
      const brnOk =
        !input.brnLast4 ||
        (matchedStudent.brn ? matchedStudent.brn.endsWith(input.brnLast4) : false);
      if (sameDob && brnOk) {
        studentId = matchedStudent.id;
        autoMatched = true;
      }
    }

    const result = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          campusId: campus?.id ?? null,
          accountType: 'PARENT',
          fullName: input.fullName,
          email,
          phone,
          passwordHash,
        },
      });

      await tx.userRole.create({
        data: { userId: user.id, roleId: parentRole.id, isDefault: true },
      });

      await tx.userScope.create({
        data: { userId: user.id, roleId: parentRole.id, scopeType: 'LINKED_CHILDREN' },
      });

      const guardian = await tx.guardian.create({
        data: { userId: user.id, fullName: input.fullName, phone: phone || '', email },
      });

      const request = await tx.parentLinkRequest.create({
        data: {
          guardianId: guardian.id,
          studentId,
          submittedStudentCode: input.studentCode.trim().toUpperCase(),
          submittedDob: dob,
          submittedBrnLast4: input.brnLast4 || null,
          relation: input.relation,
          status: 'PENDING',
          autoMatched,
        },
      });

      return { user, request };
    });

    await this.audit.log({
      actorUserId: result.user.id,
      action: 'PARENT_LINK_REQUEST_SUBMITTED',
      targetType: 'ParentLinkRequest',
      targetId: result.request.id,
      afterJson: { autoMatched, relation: input.relation },
      ipAddress,
    });

    const session = await this.issueSession(result.user.id, 'PARENT', ipAddress, userAgent);
    return {
      ...session,
      linkRequestStatus: 'PENDING',
      message:
        'Your account is ready. For child safety, your link request is pending school office verification.',
    };
  }

  /** Kid-friendly Student ID + 4–6 digit PIN login (Parent-controlled!) */
  async loginStudentWithPin(
    input: StudentPinLoginInput,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<AuthTokenResponse> {
    const student = await this.prisma.student.findUnique({
      where: { studentCode: input.studentCode.trim().toUpperCase() },
      include: { portalControl: true, userAccount: true },
    });

    if (!student || !student.isActive || !student.portalControl) {
      throw new UnauthorizedException('Invalid Student ID or PIN');
    }

    const ctrl = student.portalControl;
    if (!ctrl.isLoginEnabled || !ctrl.pinHash) {
      throw new ForbiddenException(
        'Student portal login is disabled. Ask your parent to enable it from their dashboard.',
      );
    }

    if (ctrl.lockedUntil && ctrl.lockedUntil > new Date()) {
      throw new ForbiddenException('Too many wrong PIN attempts. Please try again later.');
    }

    const valid = await bcrypt.compare(input.pin, ctrl.pinHash);
    if (!valid) {
      const nextAttempts = ctrl.failedAttempts + 1;
      await this.prisma.studentPortalControl.update({
        where: { studentId: student.id },
        data: {
          failedAttempts: nextAttempts,
          lockedUntil: nextAttempts >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null,
        },
      });
      throw new UnauthorizedException('Invalid Student ID or PIN');
    }

    let userId = student.userId;
    if (!userId) {
      const studentRole = await this.prisma.role.findUnique({ where: { code: 'STUDENT' } });
      if (!studentRole) throw new BadRequestException('STUDENT role missing');

      const createdUser = await this.prisma.$transaction(async (tx) => {
        const u = await tx.user.create({
          data: {
            campusId: student.campusId,
            accountType: 'STUDENT',
            fullName: student.nameEn,
            passwordHash: ctrl.pinHash!,
          },
        });
        await tx.userRole.create({
          data: { userId: u.id, roleId: studentRole.id, isDefault: true },
        });
        await tx.userScope.create({
          data: { userId: u.id, roleId: studentRole.id, scopeType: 'SELF', scopeRefId: student.id },
        });
        await tx.student.update({ where: { id: student.id }, data: { userId: u.id } });
        return u;
      });
      userId = createdUser.id;
    }

    await this.prisma.studentPortalControl.update({
      where: { studentId: student.id },
      data: { failedAttempts: 0, lockedUntil: null, lastLoginAt: new Date() },
    });

    return this.issueSession(userId, 'STUDENT', ipAddress, userAgent);
  }

  async refresh(rawRefreshToken: string | undefined, ipAddress?: string, userAgent?: string) {
    if (!rawRefreshToken || typeof rawRefreshToken !== 'string' || rawRefreshToken.trim().length < 20) {
      throw new UnauthorizedException('Refresh token is missing or invalid');
    }
    const tokenHash = crypto.createHash('sha256').update(rawRefreshToken).digest('hex');
    const existing = await this.prisma.refreshToken.findUnique({ where: { tokenHash } });
    if (!existing || existing.revokedAt || existing.expiresAt < new Date()) {
      throw new UnauthorizedException('Refresh token is invalid or expired');
    }

    // Rotate refresh token
    await this.prisma.refreshToken.update({
      where: { id: existing.id },
      data: { revokedAt: new Date() },
    });

    return this.issueSession(
      existing.userId,
      existing.activeRoleCode ?? undefined,
      ipAddress,
      userAgent,
    );
  }

  async logout(rawRefreshToken?: string) {
    if (!rawRefreshToken) return { ok: true };
    const tokenHash = crypto.createHash('sha256').update(rawRefreshToken).digest('hex');
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return { ok: true };
  }

  async switchRole(userId: string, roleCode: string, ipAddress?: string, userAgent?: string) {
    return this.issueSession(userId, roleCode, ipAddress, userAgent);
  }

  async getMe(userId: string, activeRoleCode?: string): Promise<AuthMeResponse> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        photoUrl: true,
        preferredLocale: true,
        accountType: true,
        permissionVersion: true,
      },
    });
    if (!user) throw new UnauthorizedException('User not found');

    const access = await this.rbacService.resolveUserAccess(userId, activeRoleCode);

    let linkedChildren: LinkedChildSummary[] | undefined;
    if (access.activeRole.code === 'PARENT') {
      const guardian = await this.prisma.guardian.findUnique({
        where: { userId },
        include: {
          students: {
            include: {
              student: {
                include: {
                  portalControl: true,
                  enrollments: {
                    take: 1,
                    orderBy: { enrolledAt: 'desc' },
                    include: { classLevel: true, version: true, section: true },
                  },
                },
              },
            },
          },
        },
      });

      linkedChildren = (guardian?.students ?? []).map((sg) => {
        const enr = sg.student.enrollments[0];
        return {
          studentId: sg.student.id,
          studentCode: sg.student.studentCode,
          nameEn: sg.student.nameEn,
          nameBn: sg.student.nameBn,
          photoUrl: sg.student.photoUrl,
          version: enr?.version.code ?? '',
          classNameEn: enr?.classLevel.nameEn ?? '',
          classNameBn: enr?.classLevel.nameBn ?? '',
          sectionName: enr?.section.name ?? '',
          rollNumber: enr?.rollNumber ?? null,
          relation: sg.relation,
          canManageStudentLogin: sg.canManageStudentLogin,
          portalControl: sg.student.portalControl
            ? {
                isLoginEnabled: sg.student.portalControl.isLoginEnabled,
                allowedModules: sg.student.portalControl
                  .allowedModulesJson as StudentPortalModule[],
                lastLoginAt: sg.student.portalControl.lastLoginAt?.toISOString() ?? null,
              }
            : null,
        };
      });
    }

    return {
      user,
      ...access,
      ...(linkedChildren !== undefined ? { linkedChildren } : {}),
    };
  }

  private async issueSession(
    userId: string,
    activeRoleCode?: string,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<AuthTokenResponse> {
    const me = await this.getMe(userId, activeRoleCode);

    const accessToken = await this.jwtService.signAsync(
      {
        sub: userId,
        activeRoleCode: me.activeRole.code,
        pv: me.user.permissionVersion,
      },
      {
        secret: getJwtAccessSecret(),
        expiresIn: (process.env.JWT_ACCESS_EXPIRES_IN || '15m') as any,
      },
    );

    const rawRefreshToken = crypto.randomBytes(48).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawRefreshToken).digest('hex');
    const days = Number(process.env.JWT_REFRESH_EXPIRES_DAYS || 14);

    await this.prisma.refreshToken.create({
      data: {
        userId,
        tokenHash,
        activeRoleCode: me.activeRole.code,
        ipAddress: ipAddress ?? null,
        userAgent: userAgent?.slice(0, 250) ?? null,
        expiresAt: new Date(Date.now() + days * 24 * 60 * 60 * 1000),
      },
    });

    return { accessToken, refreshToken: rawRefreshToken, me };
  }

  private async ensureUniqueContact(email: string | null, phone: string | null) {
    if (email) {
      const existsEmail = await this.prisma.user.findUnique({ where: { email } });
      if (existsEmail) throw new ConflictException('An account with this email already exists');
    }
    if (phone) {
      const existsPhone = await this.prisma.user.findUnique({ where: { phone } });
      if (existsPhone) throw new ConflictException('An account with this phone number already exists');
    }
  }
}
