import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type {
  AdmissionFeeItemInput,
  AdmissionInfoSectionInput,
  SchoolFacilityInput,
} from '@ais/shared';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import {
  CACHE_TTL_7_DAYS_MS,
  MemoryCacheService,
} from '../../common/cache/memory-cache.service';

@Injectable()
export class AdmissionsCmsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly cache: MemoryCacheService,
  ) {}

  private async getDefaultCampusId() {
    return this.cache.getOrSet('cms:default-campus-id', CACHE_TTL_7_DAYS_MS, async () => {
      const campus = await this.prisma.campus.findFirst({ where: { isDefault: true } });
      if (!campus) throw new NotFoundException('Default campus not found. Run DB seed first.');
      return campus.id;
    });
  }

  async getPublicData() {
    return this.cache.getOrSet('cms:admissions:public', CACHE_TTL_7_DAYS_MS, async () => {
      const campus = await this.prisma.campus.findFirst({ where: { isDefault: true } });
      if (!campus) {
        return { campus: null, versions: [], classes: [], feeItems: [], facilities: [], infoSections: [] };
      }

      const [versions, classes, feeItems, facilities, infoSections] = await Promise.all([
        this.prisma.academicVersion.findMany({ where: { isActive: true }, orderBy: { code: 'asc' } }),
        this.prisma.classLevel.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
        this.prisma.admissionFeeItem.findMany({
          where: { campusId: campus.id, isActive: true },
          include: { classLevel: { select: { id: true, code: true, nameEn: true, nameBn: true } } },
          orderBy: [{ sortOrder: 'asc' }, { category: 'asc' }, { createdAt: 'asc' }],
        }),
        this.prisma.schoolFacility.findMany({
          where: { campusId: campus.id, isActive: true },
          orderBy: [{ isFeatured: 'desc' }, { sortOrder: 'asc' }, { createdAt: 'asc' }],
        }),
        this.prisma.admissionInfoSection.findMany({
          where: { campusId: campus.id, isActive: true },
          orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
        }),
      ]);

      return {
        campus,
        versions,
        classes,
        feeItems: feeItems.map((f) => ({ ...f, amount: Number(f.amount) })),
        facilities,
        infoSections,
      };
    });
  }

  async getAllForAdmin() {
    const campusId = await this.getDefaultCampusId();
    const [versions, classes, feeItems, facilities, infoSections] = await Promise.all([
      this.prisma.academicVersion.findMany({ orderBy: { code: 'asc' } }),
      this.prisma.classLevel.findMany({ orderBy: { sortOrder: 'asc' } }),
      this.prisma.admissionFeeItem.findMany({
        where: { campusId },
        include: { classLevel: { select: { id: true, code: true, nameEn: true, nameBn: true } } },
        orderBy: [{ sortOrder: 'asc' }, { category: 'asc' }, { createdAt: 'asc' }],
      }),
      this.prisma.schoolFacility.findMany({
        where: { campusId },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      }),
      this.prisma.admissionInfoSection.findMany({
        where: { campusId },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      }),
    ]);

    return {
      versions,
      classes,
      feeItems: feeItems.map((f) => ({ ...f, amount: Number(f.amount) })),
      facilities,
      infoSections,
    };
  }

  // --- FEE ITEMS ---
  private async assertUniqueFeeItem(
    campusId: string,
    input: AdmissionFeeItemInput,
    excludeId?: string,
  ) {
    const label = input.labelEn.trim().toLowerCase();
    const rows = await this.prisma.admissionFeeItem.findMany({
      where: {
        campusId,
        versionCode: input.versionCode,
        classLevelId: input.classLevelId || null,
        category: input.category,
        billingCycle: input.billingCycle,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true, labelEn: true },
    });
    const dup = rows.find((r) => r.labelEn.trim().toLowerCase() === label);
    if (dup) {
      throw new ConflictException(
        `Fee item "${input.labelEn.trim()}" already exists for this version, class, category, and billing cycle.`,
      );
    }
  }

  async createFeeItem(input: AdmissionFeeItemInput, actorUserId: string) {
    const campusId = await this.getDefaultCampusId();
    await this.assertUniqueFeeItem(campusId, input);
    const row = await this.prisma.admissionFeeItem.create({
      data: {
        campusId,
        versionCode: input.versionCode,
        classLevelId: input.classLevelId || null,
        category: input.category,
        labelEn: input.labelEn,
        labelBn: input.labelBn,
        amount: input.amount,
        billingCycle: input.billingCycle,
        noteEn: input.noteEn || null,
        noteBn: input.noteBn || null,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
    });
    await this.audit.log({
      actorUserId,
      action: 'ADMISSION_FEE_CREATED',
      targetType: 'AdmissionFeeItem',
      targetId: row.id,
      afterJson: { labelEn: row.labelEn, amount: Number(row.amount), versionCode: row.versionCode },
    });
    this.cache.del('cms:admissions:public');
    return { ...row, amount: Number(row.amount) };
  }

  async updateFeeItem(id: string, input: AdmissionFeeItemInput, actorUserId: string) {
    const existing = await this.prisma.admissionFeeItem.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Fee item not found');
    await this.assertUniqueFeeItem(existing.campusId, input, id);

    const row = await this.prisma.admissionFeeItem.update({
      where: { id },
      data: {
        versionCode: input.versionCode,
        classLevelId: input.classLevelId || null,
        category: input.category,
        labelEn: input.labelEn,
        labelBn: input.labelBn,
        amount: input.amount,
        billingCycle: input.billingCycle,
        noteEn: input.noteEn || null,
        noteBn: input.noteBn || null,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
    });
    await this.audit.log({
      actorUserId,
      action: 'ADMISSION_FEE_UPDATED',
      targetType: 'AdmissionFeeItem',
      targetId: id,
      beforeJson: { labelEn: existing.labelEn, amount: Number(existing.amount) },
      afterJson: { labelEn: row.labelEn, amount: Number(row.amount) },
    });
    this.cache.del('cms:admissions:public');
    return { ...row, amount: Number(row.amount) };
  }

  async deleteFeeItem(id: string, actorUserId: string) {
    const existing = await this.prisma.admissionFeeItem.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Fee item not found');
    await this.prisma.admissionFeeItem.delete({ where: { id } });
    await this.audit.log({
      actorUserId,
      action: 'ADMISSION_FEE_DELETED',
      targetType: 'AdmissionFeeItem',
      targetId: id,
      beforeJson: { labelEn: existing.labelEn, amount: Number(existing.amount) },
    });
    this.cache.del('cms:admissions:public');
    return { ok: true };
  }

  // --- FACILITIES ---
  async createFacility(input: SchoolFacilityInput, actorUserId: string) {
    const campusId = await this.getDefaultCampusId();
    const row = await this.prisma.schoolFacility.create({
      data: { campusId, ...input },
    });
    await this.audit.log({
      actorUserId,
      action: 'FACILITY_CREATED',
      targetType: 'SchoolFacility',
      targetId: row.id,
      afterJson: { titleEn: row.titleEn, category: row.category },
    });
    this.cache.del('cms:admissions:public');
    return row;
  }

  async updateFacility(id: string, input: SchoolFacilityInput, actorUserId: string) {
    const existing = await this.prisma.schoolFacility.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Facility not found');
    const row = await this.prisma.schoolFacility.update({ where: { id }, data: input });
    await this.audit.log({
      actorUserId,
      action: 'FACILITY_UPDATED',
      targetType: 'SchoolFacility',
      targetId: id,
      beforeJson: { titleEn: existing.titleEn },
      afterJson: { titleEn: row.titleEn },
    });
    this.cache.del('cms:admissions:public');
    return row;
  }

  async deleteFacility(id: string, actorUserId: string) {
    const existing = await this.prisma.schoolFacility.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Facility not found');
    await this.prisma.schoolFacility.delete({ where: { id } });
    await this.audit.log({
      actorUserId,
      action: 'FACILITY_DELETED',
      targetType: 'SchoolFacility',
      targetId: id,
      beforeJson: { titleEn: existing.titleEn },
    });
    this.cache.del('cms:admissions:public');
    return { ok: true };
  }

  // --- EXTENDABLE INFO SECTIONS ---
  async createInfoSection(input: AdmissionInfoSectionInput, actorUserId: string) {
    const campusId = await this.getDefaultCampusId();
    const row = await this.prisma.admissionInfoSection.create({
      data: { campusId, ...input },
    });
    await this.audit.log({
      actorUserId,
      action: 'ADMISSION_INFO_CREATED',
      targetType: 'AdmissionInfoSection',
      targetId: row.id,
      afterJson: { titleEn: row.titleEn, sectionType: row.sectionType },
    });
    this.cache.del('cms:admissions:public');
    return row;
  }

  async updateInfoSection(id: string, input: AdmissionInfoSectionInput, actorUserId: string) {
    const existing = await this.prisma.admissionInfoSection.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Info section not found');
    const row = await this.prisma.admissionInfoSection.update({ where: { id }, data: input });
    await this.audit.log({
      actorUserId,
      action: 'ADMISSION_INFO_UPDATED',
      targetType: 'AdmissionInfoSection',
      targetId: id,
      beforeJson: { titleEn: existing.titleEn },
      afterJson: { titleEn: row.titleEn },
    });
    this.cache.del('cms:admissions:public');
    return row;
  }

  async deleteInfoSection(id: string, actorUserId: string) {
    const existing = await this.prisma.admissionInfoSection.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Info section not found');
    await this.prisma.admissionInfoSection.delete({ where: { id } });
    await this.audit.log({
      actorUserId,
      action: 'ADMISSION_INFO_DELETED',
      targetType: 'AdmissionInfoSection',
      targetId: id,
      beforeJson: { titleEn: existing.titleEn },
    });
    this.cache.del('cms:admissions:public');
    return { ok: true };
  }
}
