import { ForbiddenException, Injectable } from '@nestjs/common';
import type { RequestUser } from '../../common/decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ScopeService {
  constructor(private readonly prisma: PrismaService) {}

  isGlobal(user: RequestUser): boolean {
    if (user.activeRoleCode === 'SUPER_ADMIN') return true;
    return user.scopes.some((s) => s.scopeType === 'ALL' || s.scopeType === 'CAMPUS');
  }

  /** Returns allowed student IDs for scoped roles (null = unrestricted) */
  async getAllowedStudentIds(user: RequestUser): Promise<string[] | null> {
    if (this.isGlobal(user)) return null;

    if (user.activeRoleCode === 'PARENT') {
      const guardian = await this.prisma.guardian.findUnique({
        where: { userId: user.userId },
        include: { students: { select: { studentId: true } } },
      });
      return guardian?.students.map((s) => s.studentId) ?? [];
    }

    if (user.activeRoleCode === 'STUDENT') {
      const st = await this.prisma.student.findUnique({
        where: { userId: user.userId },
        select: { id: true },
      });
      return st ? [st.id] : [];
    }

    const sectionIds = await this.getAllowedSectionIds(user);
    if (sectionIds === null) return null;
    if (sectionIds.length === 0) return [];

    const enrollments = await this.prisma.studentEnrollment.findMany({
      where: { sectionId: { in: sectionIds }, status: 'ACTIVE' },
      select: { studentId: true },
    });
    return enrollments.map((e) => e.studentId);
  }

  /** Returns allowed section IDs for scoped roles (null = unrestricted) */
  async getAllowedSectionIds(user: RequestUser): Promise<string[] | null> {
    if (this.isGlobal(user)) return null;

    const directSections = user.scopes
      .filter((s) => s.scopeType === 'ASSIGNED_SECTIONS' && s.scopeRefId)
      .map((s) => s.scopeRefId as string);

    const assignedRows = await this.prisma.teacherAssignment.findMany({
      where: { teacherUserId: user.userId },
      select: { sectionId: true },
    });

    const versionRefs = user.scopes
      .filter((s) => s.scopeType === 'VERSION' && s.scopeRefId)
      .map((s) => s.scopeRefId as string);
    if (versionRefs.length > 0) {
      const verSections = await this.prisma.section.findMany({
        where: { versionId: { in: versionRefs } },
        select: { id: true },
      });
      return Array.from(new Set([...directSections, ...assignedRows.map((a) => a.sectionId), ...verSections.map((v) => v.id)]));
    }

    const shiftRefs = user.scopes
      .filter((s) => s.scopeType === 'SHIFT' && s.scopeRefId)
      .map((s) => s.scopeRefId as string);
    if (shiftRefs.length > 0) {
      const shiftSections = await this.prisma.section.findMany({
        where: { shiftId: { in: shiftRefs } },
        select: { id: true },
      });
      return Array.from(new Set([...directSections, ...assignedRows.map((a) => a.sectionId), ...shiftSections.map((v) => v.id)]));
    }

    const merged = Array.from(new Set([...directSections, ...assignedRows.map((a) => a.sectionId)]));

    // Parents/students can read homework/routine scoped to their enrolled sections
    if (user.activeRoleCode === 'PARENT') {
      const guardian = await this.prisma.guardian.findUnique({
        where: { userId: user.userId },
        include: {
          students: {
            include: {
              student: {
                include: { enrollments: { take: 1, orderBy: { enrolledAt: 'desc' }, select: { sectionId: true } } },
              },
            },
          },
        },
      });
      return (guardian?.students ?? [])
        .map((s) => s.student.enrollments[0]?.sectionId)
        .filter((id): id is string => Boolean(id));
    }

    if (user.activeRoleCode === 'STUDENT') {
      const st = await this.prisma.student.findUnique({
        where: { userId: user.userId },
        include: { enrollments: { take: 1, orderBy: { enrolledAt: 'desc' }, select: { sectionId: true } } },
      });
      const sid = st?.enrollments[0]?.sectionId;
      return sid ? [sid] : [];
    }

    // Staff roles without explicit assignments default to none (fail-closed!)
    if (user.activeRoleCode === 'ACCOUNTANT' || user.activeRoleCode === 'EXAM_CONTROLLER' || user.activeRoleCode === 'OFFICE_CLERK' || user.activeRoleCode === 'PRINCIPAL') {
      return null;
    }

    return merged;
  }

  async assertStudentAccess(user: RequestUser, studentId: string): Promise<void> {
    const allowed = await this.getAllowedStudentIds(user);
    if (allowed !== null && !allowed.includes(studentId)) {
      throw new ForbiddenException('You do not have scope access to this student record');
    }
  }

  async assertSectionAccess(user: RequestUser, sectionId: string): Promise<void> {
    const allowed = await this.getAllowedSectionIds(user);
    if (allowed !== null && !allowed.includes(sectionId)) {
      throw new ForbiddenException('You do not have scope access to this section');
    }
  }
}
