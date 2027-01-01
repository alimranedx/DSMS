import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { memoryStorage } from 'multer';
import { z } from 'zod';
import { PERMISSIONS } from '@ais/shared';
import { CurrentUser, type RequestUser } from '../../common/decorators/current-user.decorator';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { ProfileService } from './profile.service';

const optStr = (max: number) => z.string().trim().max(max).nullable().optional();

const updateMyProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(150).optional(),
  preferredLocale: z.enum(['en', 'bn']).optional(),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']).nullable().optional(),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format').or(z.literal('')).nullable().optional(),
  bloodGroup: optStr(10),
  emergencyPhone: optStr(25),
  presentAddress: optStr(500),
  occupation: optStr(100),
  nid: optStr(25),
  address: optStr(500),
  qualification: optStr(200),
  emergencyContact: optStr(100),
  permanentAddress: optStr(500),
  bio: optStr(1000),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters').max(100),
});

const updateStaffProfileSchema = z.object({
  employeeCode: optStr(40),
  designation: optStr(100),
  department: optStr(100),
  joiningDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format').or(z.literal('')).nullable().optional(),
  qualification: optStr(200),
  nid: optStr(25),
  bloodGroup: optStr(10),
  emergencyContact: optStr(100),
  presentAddress: optStr(500),
  permanentAddress: optStr(500),
  bio: optStr(1000),
});

const photoMulterOptions = {
  storage: memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 + 1024, files: 1, fields: 5 },
};

const signatureMulterOptions = {
  storage: memoryStorage(),
  limits: { fileSize: 512 * 1024 + 1024, files: 1, fields: 5 },
};

@ApiTags('User Profiles & Image Uploads')
@ApiBearerAuth()
@Controller('profile')
export class ProfileController {
  constructor(private readonly service: ProfileService) {}

  @Get('me')
  getMyProfile(@CurrentUser() user: RequestUser) {
    return this.service.getMyProfile(user);
  }

  @Patch('me')
  updateMyProfile(
    @CurrentUser() user: RequestUser,
    @Body(new ZodValidationPipe(updateMyProfileSchema)) body: z.infer<typeof updateMyProfileSchema>,
    @Req() req: Request,
  ) {
    return this.service.updateMyProfile(user, body, req.ip);
  }

  @Post('me/photo')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', photoMulterOptions))
  uploadMyPhoto(
    @CurrentUser() user: RequestUser,
    @UploadedFile() file: Express.Multer.File,
    @Req() req: Request,
  ) {
    return this.service.uploadMyPhoto(user, file, req.ip);
  }

  @Post('me/signature')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', signatureMulterOptions))
  uploadMySignature(
    @CurrentUser() user: RequestUser,
    @UploadedFile() file: Express.Multer.File,
    @Req() req: Request,
  ) {
    return this.service.uploadMySignature(user, file, req.ip);
  }

  @Post('me/password')
  changeMyPassword(
    @CurrentUser() user: RequestUser,
    @Body(new ZodValidationPipe(changePasswordSchema)) body: z.infer<typeof changePasswordSchema>,
    @Req() req: Request,
  ) {
    return this.service.changeMyPassword(user, body.currentPassword, body.newPassword, req.ip);
  }

  @Post('students/:studentId/photo')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', photoMulterOptions))
  uploadStudentPhoto(
    @CurrentUser() user: RequestUser,
    @Param('studentId') studentId: string,
    @UploadedFile() file: Express.Multer.File,
    @Req() req: Request,
  ) {
    return this.service.uploadStudentPhoto(user, studentId, file, req.ip);
  }

  @Post('pickups/:pickupId/photo')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', photoMulterOptions))
  uploadPickupPhoto(
    @CurrentUser() user: RequestUser,
    @Param('pickupId') pickupId: string,
    @UploadedFile() file: Express.Multer.File,
    @Req() req: Request,
  ) {
    return this.service.uploadPickupPhoto(user, pickupId, file, req.ip);
  }

  @Get('staff/:userId')
  @RequirePermission(PERMISSIONS.HR_STAFF_VIEW)
  getStaffProfile(@Param('userId') userId: string) {
    return this.service.getStaffProfile(userId);
  }

  @Patch('staff/:userId')
  @RequirePermission(PERMISSIONS.HR_STAFF_MANAGE)
  updateStaffProfile(
    @CurrentUser() user: RequestUser,
    @Param('userId') userId: string,
    @Body(new ZodValidationPipe(updateStaffProfileSchema)) body: z.infer<typeof updateStaffProfileSchema>,
    @Req() req: Request,
  ) {
    return this.service.updateStaffProfileByHr(user, userId, body, req.ip);
  }

  @Post('staff/:userId/photo')
  @RequirePermission(PERMISSIONS.HR_STAFF_MANAGE)
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', photoMulterOptions))
  uploadStaffPhoto(
    @CurrentUser() user: RequestUser,
    @Param('userId') userId: string,
    @UploadedFile() file: Express.Multer.File,
    @Req() req: Request,
  ) {
    return this.service.uploadStaffPhotoByHr(user, userId, file, req.ip);
  }

  @Post('staff/:userId/signature')
  @RequirePermission(PERMISSIONS.HR_STAFF_MANAGE)
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', signatureMulterOptions))
  uploadStaffSignature(
    @CurrentUser() user: RequestUser,
    @Param('userId') userId: string,
    @UploadedFile() file: Express.Multer.File,
    @Req() req: Request,
  ) {
    return this.service.uploadStaffSignatureByHr(user, userId, file, req.ip);
  }
}
