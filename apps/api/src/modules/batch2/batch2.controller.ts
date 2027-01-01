import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  bulkKgRubricSchema,
  bulkPromoteSchema,
  convertInquirySchema,
  createHolidaySchema,
  createPayrollSchema,
  createRoutineSlotSchema,
  createStaffLeaveSchema,
  payPayrollSchema,
  PERMISSIONS,
  reviewStaffLeaveSchema,
  updateInquirySchema,
  updateInquiryStatusSchema,
} from '@ais/shared';
import type { InquiryStatus } from '@prisma/client';
import { Batch2Service } from './batch2.service';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { CurrentUser, type RequestUser } from '../../common/decorators/current-user.decorator';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';

@ApiTags('Batch 2 — CRM, Results, Routine, Holidays, Rubrics, Promotion, HR Payroll & Docs')
@ApiBearerAuth()
@Controller('b2')
export class Batch2Controller {
  constructor(private readonly service: Batch2Service) {}

  // Inquiries CRM
  @Get('inquiries')
  @RequirePermission(PERMISSIONS.CMS_INQUIRY_MANAGE)
  listInquiries(@Query('status') status?: InquiryStatus) {
    return this.service.listInquiries(status);
  }

  @Patch('inquiries/:id/status')
  @RequirePermission(PERMISSIONS.CMS_INQUIRY_MANAGE)
  updateInquiryStatus(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateInquiryStatusSchema)) body: any,
  ) {
    return this.service.updateInquiryStatus(id, body.status, body.officeNote);
  }

  @Patch('inquiries/:id')
  @RequirePermission(PERMISSIONS.CMS_INQUIRY_MANAGE)
  updateInquiry(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateInquirySchema)) body: any,
    @CurrentUser() user: RequestUser,
  ) {
    return this.service.updateInquiry(id, body, user.userId);
  }

  @Post('inquiries/:id/convert')
  @RequirePermission(PERMISSIONS.STUDENTS_PROFILE_CREATE)
  convertInquiry(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(convertInquirySchema)) body: any,
    @CurrentUser() user: RequestUser,
  ) {
    return this.service.convertInquiryToStudent(id, body, user.userId);
  }

  // Holiday Calendar
  @Get('holidays')
  listHolidays() {
    return this.service.listHolidays();
  }

  @Post('holidays')
  @RequirePermission(PERMISSIONS.ACADEMIC_STRUCTURE_MANAGE)
  createHoliday(@Body(new ZodValidationPipe(createHolidaySchema)) body: any) {
    return this.service.createHoliday(body);
  }

  @Patch('holidays/:id')
  @RequirePermission(PERMISSIONS.ACADEMIC_STRUCTURE_MANAGE)
  updateHoliday(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(createHolidaySchema)) body: any,
  ) {
    return this.service.updateHoliday(id, body);
  }

  @Delete('holidays/:id')
  @RequirePermission(PERMISSIONS.ACADEMIC_STRUCTURE_MANAGE)
  deleteHoliday(@Param('id') id: string) {
    return this.service.deleteHoliday(id);
  }

  // Routine / Timetable (scoped!)
  @Get('routine')
  @RequirePermission(PERMISSIONS.ACADEMIC_ROUTINE_VIEW)
  listRoutine(@CurrentUser() user: RequestUser, @Query('sectionId') sectionId?: string) {
    return this.service.listRoutine(user, sectionId);
  }

  @Post('routine')
  @RequirePermission(PERMISSIONS.ACADEMIC_ROUTINE_MANAGE)
  createRoutineSlot(@Body(new ZodValidationPipe(createRoutineSlotSchema)) body: any) {
    return this.service.createRoutineSlot(body);
  }

  @Patch('routine/:id')
  @RequirePermission(PERMISSIONS.ACADEMIC_ROUTINE_MANAGE)
  updateRoutineSlot(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(createRoutineSlotSchema)) body: any,
  ) {
    return this.service.updateRoutineSlot(id, body);
  }

  @Delete('routine/:id')
  @RequirePermission(PERMISSIONS.ACADEMIC_ROUTINE_MANAGE)
  deleteRoutineSlot(@Param('id') id: string) {
    return this.service.deleteRoutineSlot(id);
  }

  // Play–KG Rubric Grading (scoped!)
  @Get('rubrics')
  @RequirePermission(PERMISSIONS.EXAMS_SETUP_VIEW)
  getKgRubrics(
    @CurrentUser() user: RequestUser,
    @Query('examId') examId: string,
    @Query('sectionId') sectionId: string,
  ) {
    return this.service.getKgRubrics(user, examId, sectionId);
  }

  @Post('rubrics/bulk')
  @RequirePermission(PERMISSIONS.EXAMS_MARKS_ENTER)
  saveKgRubricsBulk(
    @CurrentUser() user: RequestUser,
    @Body(new ZodValidationPipe(bulkKgRubricSchema)) body: any,
  ) {
    return this.service.saveKgRubricsBulk(user, body);
  }

  // Annual Promotion Wizard
  @Post('students/promote-bulk')
  @RequirePermission(PERMISSIONS.EXAMS_PROMOTION_RUN)
  promoteBulk(
    @Body(new ZodValidationPipe(bulkPromoteSchema)) body: any,
    @CurrentUser() user: RequestUser,
  ) {
    return this.service.promoteStudentsBulk(body, user.userId);
  }

  // HR Leave Requests (staff-only!)
  @Get('leaves')
  @RequirePermission(PERMISSIONS.HR_SELF_VIEW)
  listLeaves(@CurrentUser() user: RequestUser) {
    const canApprove =
      user.activeRoleCode === 'SUPER_ADMIN' ||
      user.effectivePermissions.includes(PERMISSIONS.HR_LEAVE_APPROVE);
    return this.service.listLeaves(canApprove ? undefined : user.userId);
  }

  @Post('leaves')
  @RequirePermission(PERMISSIONS.HR_SELF_VIEW)
  createLeave(
    @Body(new ZodValidationPipe(createStaffLeaveSchema)) body: any,
    @CurrentUser() user: RequestUser,
  ) {
    return this.service.createLeave(user.userId, body);
  }

  @Patch('leaves/:id/review')
  @RequirePermission(PERMISSIONS.HR_LEAVE_APPROVE)
  reviewLeave(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(reviewStaffLeaveSchema)) body: any,
    @CurrentUser() user: RequestUser,
  ) {
    return this.service.reviewLeave(id, body.status, body.reviewNote, user.userId);
  }

  // Minimal staff dropdown for Accountant payroll preparation (no full HR access needed!)
  @Get('payroll/staff-options')
  @RequirePermission(PERMISSIONS.HR_PAYROLL_PREPARE)
  listPayrollStaffOptions() {
    return this.service.listPayrollStaffOptions();
  }

  // Monthly Payroll (with Eid Bonus + Auto Cashbook Expense!)
  @Get('payroll')
  @RequirePermission(PERMISSIONS.HR_PAYROLL_PREPARE)
  listPayroll() {
    return this.service.listPayroll();
  }

  @Post('payroll')
  @RequirePermission(PERMISSIONS.HR_PAYROLL_PREPARE)
  createPayroll(@Body(new ZodValidationPipe(createPayrollSchema)) body: any) {
    return this.service.createPayroll(body);
  }

  @Post('payroll/:id/pay')
  @RequirePermission(PERMISSIONS.HR_PAYROLL_APPROVE)
  payPayroll(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(payPayrollSchema)) body: any,
    @CurrentUser() user: RequestUser,
  ) {
    return this.service.payPayroll(id, body.method, user.userId);
  }

  // Printable Document Bundle (Scope-checked!)
  @Get('documents/student/:studentId')
  @RequirePermission(PERMISSIONS.STUDENTS_PROFILE_VIEW)
  getStudentDoc(@CurrentUser() user: RequestUser, @Param('studentId') studentId: string) {
    return this.service.getStudentDocumentData(user, studentId);
  }
}
