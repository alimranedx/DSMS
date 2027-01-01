import { Controller, ForbiddenException, Get, NotFoundException, Param, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { PERMISSIONS } from '@ais/shared';
import { CurrentUser, type RequestUser } from '../../common/decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { ALLOWED_UPLOAD_CATEGORIES } from './storage.adapter';
import { UploadsService } from './uploads.service';

@ApiTags('Uploads')
@ApiBearerAuth()
@Controller('uploads')
export class UploadsController {
  constructor(
    private readonly uploadsService: UploadsService,
    private readonly prisma: PrismaService,
  ) {}

  private hasAnyPerm(user: RequestUser, perms: string[]): boolean {
    if (user.activeRoleCode === 'SUPER_ADMIN') return true;
    const set = new Set(user.effectivePermissions);
    return perms.some((p) => set.has(p));
  }

  /**
   * Enforces strict ownership / role authorization per upload category so
   * students, unrelated parents, or unauthorized users cannot fetch others'
   * passport photos, pickup photos, or Principal/Teacher digital signatures (IDOR fix).
   */
  private async assertFileAccess(
    user: RequestUser,
    category: string,
    storedUrl: string,
  ): Promise<void> {
    if (user.activeRoleCode === 'SUPER_ADMIN') return;

    if (category === 'signatures') {
      const profile = await this.prisma.staffProfile.findFirst({
        where: { signatureUrl: storedUrl },
        select: { userId: true },
      });
      if (!profile) throw new NotFoundException('File not found');
      const isOwner = profile.userId === user.userId;
      const isAuthorizedStaff =
        user.accountType === 'STAFF' &&
        this.hasAnyPerm(user, [
          PERMISSIONS.HR_STAFF_VIEW,
          PERMISSIONS.HR_STAFF_MANAGE,
          PERMISSIONS.STUDENTS_DOC_PRINT,
        ]);
      if (!isOwner && !isAuthorizedStaff) {
        throw new ForbiddenException('You are not authorized to access this signature file.');
      }
      return;
    }

    if (category === 'students') {
      const student = await this.prisma.student.findFirst({
        where: { photoUrl: storedUrl, deletedAt: null },
        select: {
          id: true,
          userId: true,
          guardians: { select: { guardian: { select: { userId: true } } } },
        },
      });
      if (!student) throw new NotFoundException('File not found');
      const isSelf = student.userId === user.userId;
      const isLinkedParent = student.guardians.some((sg) => sg.guardian.userId === user.userId);
      const isAuthorizedStaff =
        user.accountType === 'STAFF' &&
        this.hasAnyPerm(user, [
          PERMISSIONS.STUDENTS_PROFILE_VIEW,
          PERMISSIONS.STUDENTS_PROFILE_EDIT,
          PERMISSIONS.STUDENTS_DOC_PRINT,
          PERMISSIONS.STUDENTS_PICKUP_VERIFY,
          PERMISSIONS.ATTENDANCE_STUDENT_VIEW,
        ]);
      if (!isSelf && !isLinkedParent && !isAuthorizedStaff) {
        throw new ForbiddenException('You are not authorized to access this student photo.');
      }
      return;
    }

    if (category === 'pickups') {
      const pickup = await this.prisma.authorizedPickup.findFirst({
        where: { photoUrl: storedUrl },
        select: {
          student: {
            select: {
              guardians: { select: { guardian: { select: { userId: true } } } },
            },
          },
        },
      });
      if (!pickup) throw new NotFoundException('File not found');
      const isLinkedParent = pickup.student.guardians.some((sg) => sg.guardian.userId === user.userId);
      const isAuthorizedStaff =
        user.accountType === 'STAFF' &&
        this.hasAnyPerm(user, [
          PERMISSIONS.STUDENTS_PICKUP_VERIFY,
          PERMISSIONS.STUDENTS_PICKUP_VIEW,
          PERMISSIONS.STUDENTS_PICKUP_MANAGE,
          PERMISSIONS.STUDENTS_PROFILE_VIEW,
        ]);
      if (!isLinkedParent && !isAuthorizedStaff) {
        throw new ForbiddenException('You are not authorized to access this pickup photo.');
      }
      return;
    }

    if (category === 'avatars') {
      const targetUser = await this.prisma.user.findFirst({
        where: { photoUrl: storedUrl, deletedAt: null },
        select: { id: true, accountType: true },
      });
      if (!targetUser) {
        const guardian = await this.prisma.guardian.findFirst({
          where: { photoUrl: storedUrl },
          select: {
            userId: true,
            students: { select: { student: { select: { userId: true } } } },
          },
        });
        if (!guardian) throw new NotFoundException('File not found');
        const isOwn = guardian.userId === user.userId;
        const isChildOfGuardian = guardian.students.some((sg) => sg.student.userId === user.userId);
        const isAuthorizedStaff =
          user.accountType === 'STAFF' &&
          this.hasAnyPerm(user, [
            PERMISSIONS.STUDENTS_PROFILE_VIEW,
            PERMISSIONS.PARENTS_LINK_REQUEST_VIEW,
            PERMISSIONS.STUDENTS_PICKUP_VERIFY,
          ]);
        if (!isOwn && !isChildOfGuardian && !isAuthorizedStaff) {
          throw new ForbiddenException('You are not authorized to access this avatar.');
        }
        return;
      }

      if (targetUser.id === user.userId) return;
      if (user.accountType === 'STAFF' && targetUser.accountType === 'STAFF') return;
      if (
        user.accountType === 'STAFF' &&
        this.hasAnyPerm(user, [
          PERMISSIONS.RBAC_USER_MANAGE,
          PERMISSIONS.HR_STAFF_VIEW,
          PERMISSIONS.STUDENTS_PROFILE_VIEW,
          PERMISSIONS.PARENTS_LINK_REQUEST_VIEW,
        ])
      ) {
        return;
      }
      throw new ForbiddenException('You are not authorized to access this avatar.');
    }
  }

  /**
   * Authenticated & authorized image serving for avatars, student photos, pickup photos & signatures.
   */
  @Get(':category/:filename')
  async serveFile(
    @CurrentUser() user: RequestUser,
    @Param('category') category: string,
    @Param('filename') filename: string,
    @Res() res: Response,
  ) {
    if (!ALLOWED_UPLOAD_CATEGORIES.has(category)) {
      throw new NotFoundException('File not found');
    }

    const storedUrl = `/uploads/${category}/${filename}`;
    // Validate safe filename format before DB lookup
    const file = await this.uploadsService.readImage(category, filename);
    if (!file) {
      throw new NotFoundException('File not found');
    }

    await this.assertFileAccess(user, category, storedUrl);

    res.setHeader('Content-Type', file.contentType);
    res.setHeader('Content-Disposition', 'inline; filename="image.webp"');
    res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    res.setHeader('Cache-Control', 'private, max-age=86400');
    res.send(file.data);
  }
}
