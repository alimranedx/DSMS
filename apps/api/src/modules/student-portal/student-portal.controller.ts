import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import bcrypt from 'bcryptjs';
import {
  PERMISSIONS,
  updateStudentPortalControlSchema,
  type UpdateStudentPortalControlInput,
} from '@ais/shared';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { CurrentUser, type RequestUser } from '../../common/decorators/current-user.decorator';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';

@ApiTags('Student Portal & Parent Control')
@ApiBearerAuth()
@Controller('student-portal')
export class StudentPortalController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  @Get('my-children')
  @RequirePermission(PERMISSIONS.STUDENT_PORTAL_CONTROL_MANAGE)
  async getMyChildrenControls(@CurrentUser() user: RequestUser) {
    const guardian = await this.prisma.guardian.findUnique({
      where: { userId: user.userId },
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

    if (!guardian) return [];
    return guardian.students.map((sg) => {
      const enr = sg.student.enrollments[0];
      return {
        studentId: sg.student.id,
        studentCode: sg.student.studentCode,
        nameEn: sg.student.nameEn,
        nameBn: sg.student.nameBn,
        classNameEn: enr?.classLevel.nameEn ?? '',
        classNameBn: enr?.classLevel.nameBn ?? '',
        version: enr?.version.code ?? '',
        sectionName: enr?.section.name ?? '',
        canManageStudentLogin: sg.canManageStudentLogin,
        portalControl: sg.student.portalControl
          ? {
              isLoginEnabled: sg.student.portalControl.isLoginEnabled,
              allowedModules: sg.student.portalControl.allowedModulesJson,
              lastLoginAt: sg.student.portalControl.lastLoginAt,
              lockedUntil: sg.student.portalControl.lockedUntil,
            }
          : null,
      };
    });
  }

  @Patch('children/:studentId/control')
  @RequirePermission(PERMISSIONS.STUDENT_PORTAL_CONTROL_MANAGE)
  async updateChildControl(
    @Param('studentId') studentId: string,
    @Body(new ZodValidationPipe(updateStudentPortalControlSchema))
    body: UpdateStudentPortalControlInput,
    @CurrentUser() user: RequestUser,
  ) {
    const canOverride =
      user.activeRoleCode === 'SUPER_ADMIN' ||
      user.effectivePermissions.includes(PERMISSIONS.STUDENT_PORTAL_CONTROL_OVERRIDE);

    let guardianId: string | null = null;
    if (!canOverride) {
      const guardian = await this.prisma.guardian.findUnique({ where: { userId: user.userId } });
      if (!guardian) throw new ForbiddenException('Guardian profile not found');

      const link = await this.prisma.studentGuardian.findUnique({
        where: { studentId_guardianId: { studentId, guardianId: guardian.id } },
      });
      if (!link || !link.canManageStudentLogin) {
        throw new ForbiddenException('You do not have permission to manage this child portal');
      }
      guardianId = guardian.id;
    }

    const student = await this.prisma.student.findUnique({ where: { id: studentId } });
    if (!student) throw new NotFoundException('Student not found');

    const pinHash = body.newPin ? await bcrypt.hash(body.newPin, 10) : undefined;
    const defaultModules = ['MY_DAY', 'HOMEWORK', 'STUDY_MATERIALS', 'ATTENDANCE_BADGES', 'NOTICES'];

    const updated = await this.prisma.studentPortalControl.upsert({
      where: { studentId },
      update: {
        ...(body.isLoginEnabled !== undefined ? { isLoginEnabled: body.isLoginEnabled } : {}),
        ...(pinHash ? { pinHash, failedAttempts: 0, lockedUntil: null } : {}),
        ...(body.allowedModules ? { allowedModulesJson: body.allowedModules } : {}),
        updatedByGuardianId: guardianId,
      },
      create: {
        studentId,
        isLoginEnabled: body.isLoginEnabled ?? false,
        pinHash: pinHash ?? null,
        allowedModulesJson: body.allowedModules ?? defaultModules,
        updatedByGuardianId: guardianId,
      },
    });

    await this.audit.log({
      actorUserId: user.userId,
      action: 'STUDENT_PORTAL_CONTROL_UPDATED',
      targetType: 'StudentPortalControl',
      targetId: studentId,
      afterJson: {
        isLoginEnabled: updated.isLoginEnabled,
        allowedModules: updated.allowedModulesJson,
        pinChanged: Boolean(pinHash),
      },
    });

    return {
      studentId: updated.studentId,
      isLoginEnabled: updated.isLoginEnabled,
      allowedModules: updated.allowedModulesJson,
      lastLoginAt: updated.lastLoginAt,
    };
  }
}
