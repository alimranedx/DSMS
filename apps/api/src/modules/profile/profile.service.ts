import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { UploadsService } from '../uploads/uploads.service';
import { MemoryCacheService } from '../../common/cache/memory-cache.service';
import { PERMISSIONS, type ProfileResponse } from '@ais/shared';
import type { RequestUser } from '../../common/decorators/current-user.decorator';

export interface UpdateMyProfileInput {
  fullName?: string;
  preferredLocale?: 'en' | 'bn';
  gender?: 'MALE' | 'FEMALE' | 'OTHER' | null;
  dateOfBirth?: string | null;
  bloodGroup?: string | null;
  emergencyPhone?: string | null;
  presentAddress?: string | null;
  // Parent-only safe fields
  occupation?: string | null;
  nid?: string | null;
  address?: string | null;
  // Staff/Teacher/Admin self-editable safe fields (employeeCode/designation/department/joiningDate are HR-only!)
  qualification?: string | null;
  emergencyContact?: string | null;
  permanentAddress?: string | null;
  bio?: string | null;
}

export interface UpdateStaffProfileByHrInput {
  employeeCode?: string | null;
  designation?: string | null;
  department?: string | null;
  joiningDate?: string | null;
  qualification?: string | null;
  nid?: string | null;
  bloodGroup?: string | null;
  emergencyContact?: string | null;
  presentAddress?: string | null;
  permanentAddress?: string | null;
  bio?: string | null;
}

function toIsoDate(d: Date | null | undefined): string | null {
  return d ? d.toISOString().slice(0, 10) : null;
}

function cleanStr(v: string | null | undefined): string | null {
  if (v === undefined) return null;
  if (v === null) return null;
  const t = v.trim();
  return t.length > 0 ? t : null;
}

@Injectable()
export class ProfileService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly uploads: UploadsService,
    private readonly cache: MemoryCacheService,
  ) {}

  private hasPerm(user: RequestUser, perm: string): boolean {
    if (user.activeRoleCode === 'SUPER_ADMIN') return true;
    return user.effectivePermissions.includes(perm);
  }

  async getMyProfile(reqUser: RequestUser): Promise<ProfileResponse> {
    const user = await this.prisma.user.findUnique({
      where: { id: reqUser.userId },
      include: {
        staffProfile: true,
        userRoles: { include: { role: true } },
        teacherAssignments: {
          include: {
            section: { include: { classLevel: true, version: true } },
            subject: true,
          },
        },
        guardianProfile: {
          include: {
            students: {
              include: {
                student: {
                  include: {
                    enrollments: {
                      take: 1,
                      orderBy: { enrolledAt: 'desc' },
                      include: { classLevel: true, section: true },
                    },
                    authorizedPickups: { where: { isActive: true }, orderBy: { createdAt: 'desc' } },
                  },
                },
              },
            },
          },
        },
        studentAccount: {
          include: {
            enrollments: {
              take: 1,
              orderBy: { enrolledAt: 'desc' },
              include: {
                version: true,
                shift: true,
                classLevel: true,
                section: true,
                academicYear: true,
              },
            },
            guardians: { include: { guardian: true } },
          },
        },
      },
    });

    if (!user) throw new NotFoundException('User account not found');

    const roles = user.userRoles.map((ur) => ({
      code: ur.role.code,
      nameEn: ur.role.nameEn,
      nameBn: ur.role.nameBn,
      defaultDashboard: ur.role.defaultDashboard,
    }));
    const activeRole =
      roles.find((r) => r.code === reqUser.activeRoleCode) ??
      roles[0] ?? {
        code: reqUser.activeRoleCode,
        nameEn: reqUser.activeRoleCode,
        nameBn: reqUser.activeRoleCode,
        defaultDashboard: '/portal',
      };

    const staffProfile = user.staffProfile
      ? {
          employeeCode: user.staffProfile.employeeCode,
          designation: user.staffProfile.designation,
          department: user.staffProfile.department,
          joiningDate: toIsoDate(user.staffProfile.joiningDate),
          qualification: user.staffProfile.qualification,
          nid: user.staffProfile.nid,
          bloodGroup: user.staffProfile.bloodGroup,
          emergencyContact: user.staffProfile.emergencyContact,
          presentAddress: user.staffProfile.presentAddress,
          permanentAddress: user.staffProfile.permanentAddress,
          signatureUrl: user.staffProfile.signatureUrl,
          bio: user.staffProfile.bio,
        }
      : user.accountType === 'STAFF'
        ? {
            employeeCode: null,
            designation: null,
            department: null,
            joiningDate: null,
            qualification: null,
            nid: null,
            bloodGroup: user.bloodGroup,
            emergencyContact: user.emergencyPhone,
            presentAddress: user.presentAddress,
            permanentAddress: null,
            signatureUrl: null,
            bio: null,
          }
        : null;

    const guardianProfile = user.guardianProfile
      ? {
          id: user.guardianProfile.id,
          fullName: user.guardianProfile.fullName,
          phone: user.guardianProfile.phone,
          email: user.guardianProfile.email,
          nid: user.guardianProfile.nid,
          occupation: user.guardianProfile.occupation,
          photoUrl: user.guardianProfile.photoUrl ?? user.photoUrl,
          bloodGroup: user.guardianProfile.bloodGroup ?? user.bloodGroup,
          emergencyPhone: user.guardianProfile.emergencyPhone ?? user.emergencyPhone,
          address: user.guardianProfile.address ?? user.presentAddress,
          children: user.guardianProfile.students.map((sg) => {
            const enr = sg.student.enrollments[0];
            return {
              studentId: sg.student.id,
              studentCode: sg.student.studentCode,
              nameEn: sg.student.nameEn,
              nameBn: sg.student.nameBn,
              photoUrl: sg.student.photoUrl,
              relation: sg.relation,
              classNameEn: enr?.classLevel.nameEn ?? '',
              classNameBn: enr?.classLevel.nameBn ?? '',
              sectionName: enr?.section.name ?? '',
              rollNumber: enr?.rollNumber ?? null,
              authorizedPickups: sg.student.authorizedPickups.map((p) => ({
                id: p.id,
                fullName: p.fullName,
                relation: p.relation,
                phone: p.phone,
                photoUrl: p.photoUrl,
                qrToken: p.qrToken,
              })),
            };
          }),
        }
      : null;

    const st = user.studentAccount;
    const stEnr = st?.enrollments[0];
    const studentProfile = st
      ? {
          id: st.id,
          studentCode: st.studentCode,
          nameEn: st.nameEn,
          nameBn: st.nameBn,
          gender: st.gender,
          dateOfBirth: st.dateOfBirth.toISOString().slice(0, 10),
          brn: st.brn,
          bloodGroup: st.bloodGroup,
          religion: st.religion,
          photoUrl: st.photoUrl,
          medicalNotes: st.medicalNotes,
          presentAddress: st.presentAddress,
          permanentAddress: st.permanentAddress,
          admissionDate: st.admissionDate.toISOString().slice(0, 10),
          enrollment: stEnr
            ? {
                versionCode: stEnr.version.code,
                versionNameEn: stEnr.version.nameEn,
                versionNameBn: stEnr.version.nameBn,
                shiftNameEn: stEnr.shift.nameEn,
                classNameEn: stEnr.classLevel.nameEn,
                classNameBn: stEnr.classLevel.nameBn,
                sectionName: stEnr.section.name,
                rollNumber: stEnr.rollNumber,
                academicYear: stEnr.academicYear.name,
              }
            : null,
          guardians: st.guardians.map((sg) => ({
            fullName: sg.guardian.fullName,
            relation: sg.relation,
            phone: sg.guardian.phone,
            photoUrl: sg.guardian.photoUrl,
          })),
        }
      : null;

    return {
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        photoUrl: user.photoUrl ?? studentProfile?.photoUrl ?? guardianProfile?.photoUrl ?? null,
        gender: user.gender,
        dateOfBirth: toIsoDate(user.dateOfBirth),
        bloodGroup: user.bloodGroup,
        emergencyPhone: user.emergencyPhone,
        presentAddress: user.presentAddress,
        preferredLocale: user.preferredLocale,
        accountType: user.accountType,
        lastLoginAt: user.lastLoginAt ? user.lastLoginAt.toISOString() : null,
      },
      roles,
      activeRole,
      staffProfile,
      teacherAssignments: user.teacherAssignments.map((ta) => ({
        sectionName: ta.section.name,
        classNameEn: ta.section.classLevel.nameEn,
        classNameBn: ta.section.classLevel.nameBn,
        versionCode: ta.section.version.code,
        subjectNameEn: ta.subject?.nameEn ?? null,
        subjectNameBn: ta.subject?.nameBn ?? null,
        isClassTeacher: ta.isClassTeacher,
      })),
      guardianProfile,
      studentProfile,
    };
  }

  async updateMyProfile(reqUser: RequestUser, input: UpdateMyProfileInput, ipAddress?: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: reqUser.userId },
      include: { guardianProfile: true, staffProfile: true },
    });
    if (!user) throw new NotFoundException('User account not found');

    // Students have read-only official records; only language preference can be toggled
    if (user.accountType === 'STUDENT') {
      if (input.preferredLocale) {
        await this.prisma.user.update({
          where: { id: user.id },
          data: { preferredLocale: input.preferredLocale },
        });
      }
      return this.getMyProfile(reqUser);
    }

    const userData: Record<string, unknown> = {};
    if (input.fullName !== undefined && input.fullName.trim().length >= 2) {
      userData.fullName = input.fullName.trim();
    }
    if (input.preferredLocale !== undefined) userData.preferredLocale = input.preferredLocale;
    if (input.gender !== undefined) userData.gender = input.gender || null;
    if (input.dateOfBirth !== undefined) {
      userData.dateOfBirth = input.dateOfBirth ? new Date(`${input.dateOfBirth}T00:00:00.000Z`) : null;
    }
    if (input.bloodGroup !== undefined) userData.bloodGroup = cleanStr(input.bloodGroup);
    if (input.emergencyPhone !== undefined) userData.emergencyPhone = cleanStr(input.emergencyPhone);
    if (input.presentAddress !== undefined) userData.presentAddress = cleanStr(input.presentAddress);

    await this.prisma.$transaction(async (tx) => {
      if (Object.keys(userData).length > 0) {
        await tx.user.update({ where: { id: user.id }, data: userData });
      }

      if (user.accountType === 'PARENT' && user.guardianProfile) {
        await tx.guardian.update({
          where: { id: user.guardianProfile.id },
          data: {
            ...(userData.fullName ? { fullName: userData.fullName as string } : {}),
            ...(input.occupation !== undefined ? { occupation: cleanStr(input.occupation) } : {}),
            ...(input.nid !== undefined ? { nid: cleanStr(input.nid) } : {}),
            ...(input.bloodGroup !== undefined ? { bloodGroup: cleanStr(input.bloodGroup) } : {}),
            ...(input.emergencyPhone !== undefined ? { emergencyPhone: cleanStr(input.emergencyPhone) } : {}),
            ...(input.address !== undefined
              ? { address: cleanStr(input.address) }
              : input.presentAddress !== undefined
                ? { address: cleanStr(input.presentAddress) }
                : {}),
          },
        });
      }

      if (user.accountType === 'STAFF') {
        const staffData: Record<string, unknown> = {};
        if (input.qualification !== undefined) staffData.qualification = cleanStr(input.qualification);
        if (input.nid !== undefined) staffData.nid = cleanStr(input.nid);
        if (input.bloodGroup !== undefined) staffData.bloodGroup = cleanStr(input.bloodGroup);
        if (input.emergencyContact !== undefined) staffData.emergencyContact = cleanStr(input.emergencyContact);
        if (input.presentAddress !== undefined) staffData.presentAddress = cleanStr(input.presentAddress);
        if (input.permanentAddress !== undefined) staffData.permanentAddress = cleanStr(input.permanentAddress);
        if (input.bio !== undefined) staffData.bio = cleanStr(input.bio);

        if (Object.keys(staffData).length > 0) {
          await tx.staffProfile.upsert({
            where: { userId: user.id },
            update: staffData,
            create: { userId: user.id, ...staffData },
          });
        }
      }
    });

    await this.audit.log({
      actorUserId: user.id,
      action: 'PROFILE_UPDATED',
      targetType: 'User',
      targetId: user.id,
      afterJson: { fields: Object.keys(input) },
      ipAddress,
    });

    return this.getMyProfile(reqUser);
  }

  async uploadMyPhoto(reqUser: RequestUser, file: Express.Multer.File | undefined, ipAddress?: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: reqUser.userId },
      include: { guardianProfile: true },
    });
    if (!user) throw new NotFoundException('User account not found');
    if (user.accountType === 'STUDENT') {
      throw new ForbiddenException(
        'Students cannot change their official school photo. Please ask your parent or school office.',
      );
    }

    const oldUrl = user.photoUrl;
    const photoUrl = await this.uploads.saveImage('avatars', file);
    try {
      await this.prisma.$transaction(async (tx) => {
        await tx.user.update({ where: { id: user.id }, data: { photoUrl } });
        if (user.guardianProfile) {
          await tx.guardian.update({ where: { id: user.guardianProfile.id }, data: { photoUrl } });
        }
      });
    } catch (err) {
      await this.uploads.deleteFile(photoUrl);
      throw err;
    }
    if (oldUrl && oldUrl !== photoUrl) {
      await this.uploads.deleteFile(oldUrl);
    }

    await this.audit.log({
      actorUserId: user.id,
      action: 'PROFILE_PHOTO_UPDATED',
      targetType: 'User',
      targetId: user.id,
      afterJson: { photoUrl },
      ipAddress,
    });

    return { photoUrl };
  }

  async uploadMySignature(reqUser: RequestUser, file: Express.Multer.File | undefined, ipAddress?: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: reqUser.userId },
      include: { staffProfile: true },
    });
    if (!user) throw new NotFoundException('User account not found');
    if (user.accountType !== 'STAFF') {
      throw new ForbiddenException('Digital signatures are only available for staff, teachers, and admins.');
    }

    const oldSig = user.staffProfile?.signatureUrl;
    const signatureUrl = await this.uploads.saveImage('signatures', file);
    try {
      await this.prisma.staffProfile.upsert({
        where: { userId: user.id },
        update: { signatureUrl },
        create: { userId: user.id, signatureUrl },
      });
    } catch (err) {
      await this.uploads.deleteFile(signatureUrl);
      throw err;
    }
    if (oldSig && oldSig !== signatureUrl) {
      await this.uploads.deleteFile(oldSig);
    }

    await this.audit.log({
      actorUserId: user.id,
      action: 'STAFF_SIGNATURE_UPDATED',
      targetType: 'StaffProfile',
      targetId: user.id,
      afterJson: { signatureUrl },
      ipAddress,
    });

    return { signatureUrl };
  }

  async changeMyPassword(
    reqUser: RequestUser,
    currentPassword: string,
    newPassword: string,
    ipAddress?: string,
  ) {
    const user = await this.prisma.user.findUnique({ where: { id: reqUser.userId } });
    if (!user) throw new NotFoundException('User account not found');
    if (user.accountType === 'STUDENT') {
      throw new ForbiddenException('Student PIN is managed by your parent from Parent Controls.');
    }

    const match = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!match) {
      throw new BadRequestException('Current password is incorrect.');
    }
    if (currentPassword === newPassword) {
      throw new BadRequestException('New password must be different from your current password.');
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await this.prisma.$transaction(async (tx) => {
      await tx.user.update({ where: { id: user.id }, data: { passwordHash } });
      // Revoke all existing refresh tokens so stolen sessions are invalidated
      await tx.refreshToken.updateMany({
        where: { userId: user.id, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    });

    await this.audit.log({
      actorUserId: user.id,
      action: 'PASSWORD_CHANGED',
      targetType: 'User',
      targetId: user.id,
      ipAddress,
    });

    return { ok: true, message: 'Password updated successfully.' };
  }

  /**
   * Upload a student's passport photo:
   * Allowed for Admin/Office (`students.profile.edit`) OR a verified linked Parent!
   */
  async uploadStudentPhoto(
    reqUser: RequestUser,
    studentId: string,
    file: Express.Multer.File | undefined,
    ipAddress?: string,
  ) {
    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
      include: { guardians: { include: { guardian: true } } },
    });
    if (!student || student.deletedAt) throw new NotFoundException('Student not found');

    const isStaffAllowed = this.hasPerm(reqUser, PERMISSIONS.STUDENTS_PROFILE_EDIT);
    const isLinkedParent = student.guardians.some(
      (sg) => sg.guardian.userId === reqUser.userId,
    );

    if (!isStaffAllowed && !isLinkedParent) {
      throw new ForbiddenException('You do not have permission to update this student photo.');
    }

    const oldStudentPhoto = student.photoUrl;
    const photoUrl = await this.uploads.saveImage('students', file);
    try {
      await this.prisma.student.update({ where: { id: student.id }, data: { photoUrl } });
    } catch (err) {
      await this.uploads.deleteFile(photoUrl);
      throw err;
    }
    if (oldStudentPhoto && oldStudentPhoto !== photoUrl) {
      await this.uploads.deleteFile(oldStudentPhoto);
    }

    await this.audit.log({
      actorUserId: reqUser.userId,
      action: 'STUDENT_PHOTO_UPDATED',
      targetType: 'Student',
      targetId: student.id,
      afterJson: { photoUrl, updatedBy: isStaffAllowed ? 'STAFF' : 'LINKED_PARENT' },
      ipAddress,
    });

    return { photoUrl };
  }

  /**
   * Upload an authorized pickup person's photo (verified linked Parent OR Admin/Office).
   */
  async uploadPickupPhoto(
    reqUser: RequestUser,
    pickupId: string,
    file: Express.Multer.File | undefined,
    ipAddress?: string,
  ) {
    const pickup = await this.prisma.authorizedPickup.findUnique({
      where: { id: pickupId },
      include: {
        student: { include: { guardians: { include: { guardian: true } } } },
      },
    });
    if (!pickup) throw new NotFoundException('Authorized pickup record not found');

    const isStaffAllowed =
      this.hasPerm(reqUser, PERMISSIONS.STUDENTS_PROFILE_EDIT) ||
      this.hasPerm(reqUser, PERMISSIONS.STUDENTS_PICKUP_MANAGE);
    const isLinkedParent = pickup.student.guardians.some(
      (sg) => sg.guardian.userId === reqUser.userId,
    );

    if (!isStaffAllowed && !isLinkedParent) {
      throw new ForbiddenException('You do not have permission to update this pickup photo.');
    }

    const oldPickupPhoto = pickup.photoUrl;
    const photoUrl = await this.uploads.saveImage('pickups', file);
    try {
      await this.prisma.authorizedPickup.update({ where: { id: pickup.id }, data: { photoUrl } });
    } catch (err) {
      await this.uploads.deleteFile(photoUrl);
      throw err;
    }
    if (oldPickupPhoto && oldPickupPhoto !== photoUrl) {
      await this.uploads.deleteFile(oldPickupPhoto);
    }

    await this.audit.log({
      actorUserId: reqUser.userId,
      action: 'PICKUP_PHOTO_UPDATED',
      targetType: 'AuthorizedPickup',
      targetId: pickup.id,
      afterJson: { photoUrl },
      ipAddress,
    });

    return { photoUrl };
  }

  // ============================================================
  // HR / ADMIN STAFF PROFILE MANAGEMENT
  // ============================================================

  async getStaffProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        staffProfile: true,
        userRoles: { include: { role: true } },
      },
    });
    if (!user || user.deletedAt || user.accountType !== 'STAFF') {
      throw new NotFoundException('Staff member not found');
    }
    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      photoUrl: user.photoUrl,
      gender: user.gender,
      dateOfBirth: toIsoDate(user.dateOfBirth),
      bloodGroup: user.bloodGroup,
      emergencyPhone: user.emergencyPhone,
      presentAddress: user.presentAddress,
      isActive: user.isActive,
      roles: user.userRoles.map((ur) => ur.role),
      staffProfile: user.staffProfile
        ? {
            employeeCode: user.staffProfile.employeeCode,
            designation: user.staffProfile.designation,
            department: user.staffProfile.department,
            joiningDate: toIsoDate(user.staffProfile.joiningDate),
            qualification: user.staffProfile.qualification,
            nid: user.staffProfile.nid,
            bloodGroup: user.staffProfile.bloodGroup,
            emergencyContact: user.staffProfile.emergencyContact,
            presentAddress: user.staffProfile.presentAddress,
            permanentAddress: user.staffProfile.permanentAddress,
            signatureUrl: user.staffProfile.signatureUrl,
            bio: user.staffProfile.bio,
          }
        : null,
    };
  }

  async updateStaffProfileByHr(
    reqUser: RequestUser,
    userId: string,
    input: UpdateStaffProfileByHrInput,
    ipAddress?: string,
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { staffProfile: true },
    });
    if (!user || user.deletedAt || user.accountType !== 'STAFF') {
      throw new NotFoundException('Staff member not found');
    }

    const empCode = input.employeeCode !== undefined ? cleanStr(input.employeeCode)?.toUpperCase() ?? null : undefined;
    if (empCode) {
      const dup = await this.prisma.staffProfile.findFirst({
        where: { employeeCode: empCode, userId: { not: userId } },
      });
      if (dup) {
        throw new ConflictException(`Employee ID "${empCode}" is already assigned to another staff member.`);
      }
    }

    const data: Record<string, unknown> = {};
    if (empCode !== undefined) data.employeeCode = empCode;
    if (input.designation !== undefined) data.designation = cleanStr(input.designation);
    if (input.department !== undefined) data.department = cleanStr(input.department);
    if (input.joiningDate !== undefined) {
      data.joiningDate = input.joiningDate ? new Date(`${input.joiningDate}T00:00:00.000Z`) : null;
    }
    if (input.qualification !== undefined) data.qualification = cleanStr(input.qualification);
    if (input.nid !== undefined) data.nid = cleanStr(input.nid);
    if (input.bloodGroup !== undefined) data.bloodGroup = cleanStr(input.bloodGroup);
    if (input.emergencyContact !== undefined) data.emergencyContact = cleanStr(input.emergencyContact);
    if (input.presentAddress !== undefined) data.presentAddress = cleanStr(input.presentAddress);
    if (input.permanentAddress !== undefined) data.permanentAddress = cleanStr(input.permanentAddress);
    if (input.bio !== undefined) data.bio = cleanStr(input.bio);

    await this.prisma.staffProfile.upsert({
      where: { userId },
      update: data,
      create: { userId, ...data },
    });

    if (input.bloodGroup !== undefined) {
      await this.prisma.user.update({
        where: { id: userId },
        data: { bloodGroup: cleanStr(input.bloodGroup) },
      });
    }

    await this.cache.delByPrefix(`rbac:access:${userId}:`).catch(() => {});

    await this.audit.log({
      actorUserId: reqUser.userId,
      action: 'STAFF_PROFILE_UPDATED',
      targetType: 'StaffProfile',
      targetId: userId,
      afterJson: data,
      ipAddress,
    });

    return this.getStaffProfile(userId);
  }

  async uploadStaffPhotoByHr(
    reqUser: RequestUser,
    userId: string,
    file: Express.Multer.File | undefined,
    ipAddress?: string,
  ) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user || user.deletedAt || user.accountType !== 'STAFF') {
      throw new NotFoundException('Staff member not found');
    }

    const oldStaffPhoto = user.photoUrl;
    const photoUrl = await this.uploads.saveImage('avatars', file);
    try {
      await this.prisma.user.update({ where: { id: userId }, data: { photoUrl } });
    } catch (err) {
      await this.uploads.deleteFile(photoUrl);
      throw err;
    }
    if (oldStaffPhoto && oldStaffPhoto !== photoUrl) {
      await this.uploads.deleteFile(oldStaffPhoto);
    }

    await this.audit.log({
      actorUserId: reqUser.userId,
      action: 'STAFF_PHOTO_UPDATED',
      targetType: 'User',
      targetId: userId,
      afterJson: { photoUrl },
      ipAddress,
    });

    return { photoUrl };
  }

  async uploadStaffSignatureByHr(
    reqUser: RequestUser,
    userId: string,
    file: Express.Multer.File | undefined,
    ipAddress?: string,
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { staffProfile: true },
    });
    if (!user || user.deletedAt || user.accountType !== 'STAFF') {
      throw new NotFoundException('Staff member not found');
    }

    const oldStaffSig = user.staffProfile?.signatureUrl;
    const signatureUrl = await this.uploads.saveImage('signatures', file);
    try {
      await this.prisma.staffProfile.upsert({
        where: { userId },
        update: { signatureUrl },
        create: { userId, signatureUrl },
      });
    } catch (err) {
      await this.uploads.deleteFile(signatureUrl);
      throw err;
    }
    if (oldStaffSig && oldStaffSig !== signatureUrl) {
      await this.uploads.deleteFile(oldStaffSig);
    }

    await this.audit.log({
      actorUserId: reqUser.userId,
      action: 'STAFF_SIGNATURE_UPDATED',
      targetType: 'StaffProfile',
      targetId: userId,
      afterJson: { signatureUrl },
      ipAddress,
    });

    return { signatureUrl };
  }
}
