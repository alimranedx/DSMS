import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  admissionFeeItemSchema,
  admissionInfoSectionSchema,
  PERMISSIONS,
  schoolFacilitySchema,
  type AdmissionFeeItemInput,
  type AdmissionInfoSectionInput,
  type SchoolFacilityInput,
} from '@ais/shared';
import { AdmissionsCmsService } from './admissions-cms.service';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { CurrentUser, type RequestUser } from '../../common/decorators/current-user.decorator';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';

@ApiTags('Admissions, Fees & Facilities CMS')
@ApiBearerAuth()
@Controller('admissions-cms')
export class AdmissionsCmsController {
  constructor(private readonly service: AdmissionsCmsService) {}

  @Get('all')
  @RequirePermission(PERMISSIONS.CMS_ADMISSION_VIEW)
  getAll() {
    return this.service.getAllForAdmin();
  }

  @Post('fees')
  @RequirePermission(PERMISSIONS.CMS_ADMISSION_MANAGE)
  createFee(
    @Body(new ZodValidationPipe(admissionFeeItemSchema)) body: AdmissionFeeItemInput,
    @CurrentUser() user: RequestUser,
  ) {
    return this.service.createFeeItem(body, user.userId);
  }

  @Patch('fees/:id')
  @RequirePermission(PERMISSIONS.CMS_ADMISSION_MANAGE)
  updateFee(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(admissionFeeItemSchema)) body: AdmissionFeeItemInput,
    @CurrentUser() user: RequestUser,
  ) {
    return this.service.updateFeeItem(id, body, user.userId);
  }

  @Delete('fees/:id')
  @RequirePermission(PERMISSIONS.CMS_ADMISSION_MANAGE)
  deleteFee(@Param('id') id: string, @CurrentUser() user: RequestUser) {
    return this.service.deleteFeeItem(id, user.userId);
  }

  @Post('facilities')
  @RequirePermission(PERMISSIONS.CMS_ADMISSION_MANAGE)
  createFacility(
    @Body(new ZodValidationPipe(schoolFacilitySchema)) body: SchoolFacilityInput,
    @CurrentUser() user: RequestUser,
  ) {
    return this.service.createFacility(body, user.userId);
  }

  @Patch('facilities/:id')
  @RequirePermission(PERMISSIONS.CMS_ADMISSION_MANAGE)
  updateFacility(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(schoolFacilitySchema)) body: SchoolFacilityInput,
    @CurrentUser() user: RequestUser,
  ) {
    return this.service.updateFacility(id, body, user.userId);
  }

  @Delete('facilities/:id')
  @RequirePermission(PERMISSIONS.CMS_ADMISSION_MANAGE)
  deleteFacility(@Param('id') id: string, @CurrentUser() user: RequestUser) {
    return this.service.deleteFacility(id, user.userId);
  }

  @Post('info-sections')
  @RequirePermission(PERMISSIONS.CMS_ADMISSION_MANAGE)
  createInfoSection(
    @Body(new ZodValidationPipe(admissionInfoSectionSchema)) body: AdmissionInfoSectionInput,
    @CurrentUser() user: RequestUser,
  ) {
    return this.service.createInfoSection(body, user.userId);
  }

  @Patch('info-sections/:id')
  @RequirePermission(PERMISSIONS.CMS_ADMISSION_MANAGE)
  updateInfoSection(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(admissionInfoSectionSchema)) body: AdmissionInfoSectionInput,
    @CurrentUser() user: RequestUser,
  ) {
    return this.service.updateInfoSection(id, body, user.userId);
  }

  @Delete('info-sections/:id')
  @RequirePermission(PERMISSIONS.CMS_ADMISSION_MANAGE)
  deleteInfoSection(@Param('id') id: string, @CurrentUser() user: RequestUser) {
    return this.service.deleteInfoSection(id, user.userId);
  }
}
