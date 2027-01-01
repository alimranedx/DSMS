import { Body, Controller, Get, NotFoundException, Param, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { publicAdmissionInquirySchema } from '@ais/shared';
import { Public } from '../../common/decorators/public.decorator';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { PrismaService } from '../prisma/prisma.service';
import { AdmissionsCmsService } from '../admissions-cms/admissions-cms.service';
import { Batch2Service } from '../batch2/batch2.service';

@ApiTags('Public Website (SEO)')
@Controller('public')
export class PublicController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly admissionsCms: AdmissionsCmsService,
    private readonly batch2: Batch2Service,
  ) {}

  @Public()
  @Post('admission-inquiries')
  submitInquiry(@Body(new ZodValidationPipe(publicAdmissionInquirySchema)) body: any) {
    return this.batch2.submitPublicInquiry(body);
  }

  @Public()
  @Get('results/exams')
  getPublishedExams() {
    return this.batch2.getPublicPublishedExams();
  }

  @Public()
  @Get('results/lookup')
  lookupResult(
    @Query('studentCode') studentCode: string,
    @Query('examId') examId: string,
    @Query('dob') dob: string,
  ) {
    return this.batch2.lookupPublicResult(studentCode || '', examId || '', dob || '');
  }

  @Public()
  @Get('holidays')
  getPublicHolidays() {
    return this.batch2.listHolidays();
  }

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
  async getPublicNotices(@Query('limit') limit?: string) {
    const parsed = limit ? Number(limit) : 50;
    const take = Number.isFinite(parsed) ? Math.min(Math.max(Math.floor(parsed), 1), 100) : 50;
    return this.prisma.notice.findMany({
      where: { audience: 'PUBLIC', isPublished: true },
      orderBy: [{ isPinned: 'desc' }, { publishedAt: 'desc' }],
      take,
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

  @Public()
  @Get('notices/:slug')
  async getPublicNoticeBySlug(@Param('slug') slug: string) {
    const notice = await this.prisma.notice.findFirst({
      where: { slug, audience: 'PUBLIC', isPublished: true },
      select: {
        id: true,
        slug: true,
        titleEn: true,
        titleBn: true,
        bodyEn: true,
        bodyBn: true,
        isPinned: true,
        publishedAt: true,
        createdAt: true,
      },
    });
    if (!notice) {
      throw new NotFoundException('Announcement not found');
    }
    return notice;
  }
}
