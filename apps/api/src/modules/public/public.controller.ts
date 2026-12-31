import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { AdmissionsCmsService } from '../admissions-cms/admissions-cms.service';

@ApiTags('Public Website (SEO)')
@Controller('public')
export class PublicController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly admissionsCms: AdmissionsCmsService,
  ) {}

  @Public()
  @Get('admissions')
  getAdmissionsData() {
    return this.admissionsCms.getPublicData();
  }

  @Public()
  @Get('school-info')
  async getSchoolInfo() {
    const [campus, versions, shifts, classes] = await Promise.all([
      this.prisma.campus.findFirst({ where: { isDefault: true } }),
      this.prisma.academicVersion.findMany({ where: { isActive: true }, orderBy: { code: 'asc' } }),
      this.prisma.shift.findMany({ where: { isActive: true }, orderBy: { startTime: 'asc' } }),
      this.prisma.classLevel.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
    ]);

    return { campus, versions, shifts, classes };
  }

  @Public()
  @Get('notices')
  async getPublicNotices() {
    return this.prisma.notice.findMany({
      where: { audience: 'PUBLIC', isPublished: true },
      orderBy: [{ isPinned: 'desc' }, { publishedAt: 'desc' }],
      take: 10,
      select: {
        id: true,
        slug: true,
        titleEn: true,
        titleBn: true,
        bodyEn: true,
        bodyBn: true,
        isPinned: true,
        publishedAt: true,
      },
    });
  }
}
