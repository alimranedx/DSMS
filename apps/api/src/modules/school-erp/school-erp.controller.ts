import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  admitStudentSchema,
  bulkAttendanceSchema,
  bulkMarksSchema,
  collectPaymentSchema,
  createCashbookEntrySchema,
  createExamSchema,
  createHomeworkSchema,
  createNoticeSchema,
  createPickupSchema,
  createSectionSchema,
  createStaffSchema,
  createSubjectSchema,
  generateSectionInvoicesSchema,
  PERMISSIONS,
  publishExamSchema,
  updateStudentSchema,
  voidPaymentSchema,
} from '@ais/shared';
import { SchoolErpService } from './school-erp.service';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { CurrentUser, type RequestUser } from '../../common/decorators/current-user.decorator';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';

@ApiTags('School ERP Core Modules (Validated & Scoped)')
@ApiBearerAuth()
@Controller('erp')
export class SchoolErpController {
  constructor(private readonly service: SchoolErpService) {}

  @Get('dashboard/summary')
  @RequirePermission(PERMISSIONS.DASHBOARD_EXECUTIVE_VIEW)
  getDashboardSummary() {
    return this.service.getDashboardSummary();
  }

  @Get('dashboard/analytics')
  @RequirePermission(PERMISSIONS.DASHBOARD_EXECUTIVE_VIEW)
  getDashboardAnalytics() {
    return this.service.getDashboardAnalytics();
  }

  @Get('notifications')
  getNotifications(@CurrentUser() user: RequestUser) {
    return this.service.getNotifications(user);
  }

  // Live Parent & Student Overviews
  @Get('portal/parent-overview')
  @RequirePermission(PERMISSIONS.DASHBOARD_PARENT_VIEW)
  getParentOverview(@CurrentUser() user: RequestUser) {
    return this.service.getParentOverview(user);
  }

  @Get('portal/student-overview')
  @RequirePermission(PERMISSIONS.DASHBOARD_STUDENT_VIEW)
  getStudentOverview(@CurrentUser() user: RequestUser) {
    return this.service.getStudentOverview(user);
  }

  @Get('portal/teacher-overview')
  @RequirePermission(PERMISSIONS.DASHBOARD_TEACHER_VIEW)
  getTeacherOverview(@CurrentUser() user: RequestUser) {
    return this.service.getTeacherOverview(user);
  }

  // Academics (sections scoped to caller's allowed sections!)
  @Get('academics')
  getAcademics(@CurrentUser() user: RequestUser) {
    return this.service.getAcademics(user);
  }

  @Post('sections')
  @RequirePermission(PERMISSIONS.ACADEMIC_STRUCTURE_MANAGE)
  createSection(@Body(new ZodValidationPipe(createSectionSchema)) body: any) {
    return this.service.createSection(body);
  }

  @Patch('sections/:id')
  @RequirePermission(PERMISSIONS.ACADEMIC_STRUCTURE_MANAGE)
  updateSection(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(createSectionSchema)) body: any,
  ) {
    return this.service.updateSection(id, body);
  }

  @Delete('sections/:id')
  @RequirePermission(PERMISSIONS.ACADEMIC_STRUCTURE_MANAGE)
  deleteSection(@Param('id') id: string, @CurrentUser() user: RequestUser) {
    return this.service.deleteSection(id, user.userId);
  }

  @Post('subjects')
  @RequirePermission(PERMISSIONS.ACADEMIC_STRUCTURE_MANAGE)
  createSubject(@Body(new ZodValidationPipe(createSubjectSchema)) body: any) {
    return this.service.createSubject(body);
  }

  @Patch('subjects/:id')
  @RequirePermission(PERMISSIONS.ACADEMIC_STRUCTURE_MANAGE)
  updateSubject(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(createSubjectSchema)) body: any,
  ) {
    return this.service.updateSubject(id, body);
  }

  @Delete('subjects/:id')
  @RequirePermission(PERMISSIONS.ACADEMIC_STRUCTURE_MANAGE)
  deleteSubject(@Param('id') id: string, @CurrentUser() user: RequestUser) {
    return this.service.deleteSubject(id, user.userId);
  }

  // Students & Authorized Pickup
  @Get('students')
  @RequirePermission(PERMISSIONS.STUDENTS_PROFILE_VIEW)
  listStudents(
    @CurrentUser() user: RequestUser,
    @Query('sectionId') sectionId?: string,
    @Query('classLevelId') classLevelId?: string,
    @Query('versionId') versionId?: string,
    @Query('versionCode') versionCode?: string,
    @Query('admissionFrom') admissionFrom?: string,
    @Query('admissionTo') admissionTo?: string,
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.service.listStudents(user, {
      sectionId,
      classLevelId,
      versionId,
      versionCode,
      admissionFrom,
      admissionTo,
      search,
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
    });
  }

  @Post('students')
  @RequirePermission(PERMISSIONS.STUDENTS_PROFILE_CREATE)
  admitStudent(
    @Body(new ZodValidationPipe(admitStudentSchema)) body: any,
    @CurrentUser() user: RequestUser,
  ) {
    return this.service.admitStudent(body, user.userId);
  }

  @Patch('students/:id')
  @RequirePermission(PERMISSIONS.STUDENTS_PROFILE_EDIT)
  updateStudent(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateStudentSchema)) body: any,
    @CurrentUser() user: RequestUser,
  ) {
    return this.service.updateStudent(user, id, body);
  }

  @Delete('students/:id')
  @RequirePermission(PERMISSIONS.STUDENTS_PROFILE_DELETE)
  deleteStudent(@Param('id') id: string, @CurrentUser() user: RequestUser) {
    return this.service.deleteStudent(id, user.userId);
  }

  @Get('students/:id/pickups')
  @RequirePermission(PERMISSIONS.STUDENTS_PICKUP_VIEW)
  listPickups(@CurrentUser() user: RequestUser, @Param('id') studentId: string) {
    return this.service.listPickups(user, studentId);
  }

  @Post('students/:id/pickups')
  @RequirePermission(PERMISSIONS.STUDENTS_PICKUP_MANAGE)
  createPickup(
    @Param('id') studentId: string,
    @Body(new ZodValidationPipe(createPickupSchema)) body: any,
    @CurrentUser() user: RequestUser,
  ) {
    return this.service.createPickup(user, studentId, body);
  }

  @Delete('pickups/:pickupId')
  @RequirePermission(PERMISSIONS.STUDENTS_PICKUP_MANAGE)
  deletePickup(@Param('pickupId') pickupId: string, @CurrentUser() user: RequestUser) {
    return this.service.deletePickup(user, pickupId);
  }

  @Get('gate/verify/:qrToken')
  @RequirePermission(PERMISSIONS.STUDENTS_PICKUP_VERIFY)
  verifyPickupQr(@Param('qrToken') qrToken: string) {
    return this.service.verifyPickupQr(qrToken);
  }

  // Attendance
  @Get('attendance')
  @RequirePermission(PERMISSIONS.ATTENDANCE_STUDENT_VIEW)
  getAttendanceSheet(
    @CurrentUser() user: RequestUser,
    @Query('sectionId') sectionId: string,
    @Query('date') date: string,
  ) {
    return this.service.getAttendanceSheet(user, sectionId, date);
  }

  @Post('attendance/bulk')
  @RequirePermission(PERMISSIONS.ATTENDANCE_STUDENT_MARK)
  saveAttendanceBulk(
    @Body(new ZodValidationPipe(bulkAttendanceSchema)) body: any,
    @CurrentUser() user: RequestUser,
  ) {
    return this.service.saveAttendanceBulk(user, body);
  }

  @Get('attendance/student/:studentId')
  @RequirePermission(PERMISSIONS.ATTENDANCE_STUDENT_VIEW)
  getStudentAttendance(
    @CurrentUser() user: RequestUser,
    @Param('studentId') studentId: string,
  ) {
    return this.service.getStudentAttendanceSummary(user, studentId);
  }

  // Homework / Digital Diary
  @Get('homework')
  @RequirePermission(PERMISSIONS.DIARY_HOMEWORK_VIEW)
  listHomework(@CurrentUser() user: RequestUser, @Query('sectionId') sectionId?: string) {
    return this.service.listHomework(user, sectionId);
  }

  @Post('homework')
  @RequirePermission(PERMISSIONS.DIARY_HOMEWORK_MANAGE)
  createHomework(
    @Body(new ZodValidationPipe(createHomeworkSchema)) body: any,
    @CurrentUser() user: RequestUser,
  ) {
    return this.service.createHomework(user, body);
  }

  @Patch('homework/:id')
  @RequirePermission(PERMISSIONS.DIARY_HOMEWORK_MANAGE)
  updateHomework(
    @CurrentUser() user: RequestUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(createHomeworkSchema)) body: any,
  ) {
    return this.service.updateHomework(user, id, body);
  }

  @Delete('homework/:id')
  @RequirePermission(PERMISSIONS.DIARY_HOMEWORK_MANAGE)
  deleteHomework(@CurrentUser() user: RequestUser, @Param('id') id: string) {
    return this.service.deleteHomework(user, id);
  }

  // Notices CMS
  @Get('notices')
  @RequirePermission(PERMISSIONS.COMMS_NOTICE_VIEW)
  listNotices() {
    return this.service.listAllNotices();
  }

  @Post('notices')
  @RequirePermission(PERMISSIONS.COMMS_NOTICE_MANAGE)
  createNotice(
    @Body(new ZodValidationPipe(createNoticeSchema)) body: any,
    @CurrentUser() user: RequestUser,
  ) {
    return this.service.createNotice(body, user.userId);
  }

  @Patch('notices/:id')
  @RequirePermission(PERMISSIONS.COMMS_NOTICE_MANAGE)
  updateNotice(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(createNoticeSchema)) body: any,
  ) {
    return this.service.updateNotice(id, body);
  }

  @Delete('notices/:id')
  @RequirePermission(PERMISSIONS.COMMS_NOTICE_MANAGE)
  deleteNotice(@Param('id') id: string) {
    return this.service.deleteNotice(id);
  }

  // Fees, Receipts & Auditable Void
  @Get('fees/invoices')
  @RequirePermission(PERMISSIONS.FEES_INVOICE_VIEW)
  listInvoices(
    @CurrentUser() user: RequestUser,
    @Query('status') status?: string,
    @Query('studentId') studentId?: string,
  ) {
    return this.service.listInvoices(user, { status, studentId });
  }

  @Post('fees/generate-section')
  @RequirePermission(PERMISSIONS.FEES_INVOICE_GENERATE)
  generateSectionInvoices(
    @Body(new ZodValidationPipe(generateSectionInvoicesSchema)) body: any,
    @CurrentUser() user: RequestUser,
  ) {
    return this.service.generateSectionInvoices(body, user.userId);
  }

  @Post('fees/payments')
  @RequirePermission(PERMISSIONS.FEES_PAYMENT_COLLECT)
  collectPayment(
    @Body(new ZodValidationPipe(collectPaymentSchema)) body: any,
    @CurrentUser() user: RequestUser,
  ) {
    return this.service.collectPayment(body, user.userId);
  }

  @Post('fees/payments/:id/void')
  @RequirePermission(PERMISSIONS.FEES_PAYMENT_VOID)
  voidPayment(
    @Param('id') paymentId: string,
    @Body(new ZodValidationPipe(voidPaymentSchema)) body: { reason: string },
    @CurrentUser() user: RequestUser,
  ) {
    return this.service.voidPayment(paymentId, body.reason, user.userId);
  }

  // Accounts Cashbook
  @Get('accounts/cashbook')
  @RequirePermission(PERMISSIONS.ACCOUNTS_LEDGER_VIEW)
  listCashbook() {
    return this.service.listCashbook();
  }

  @Post('accounts/cashbook')
  @RequirePermission(PERMISSIONS.ACCOUNTS_LEDGER_MANAGE)
  createCashbookEntry(
    @Body(new ZodValidationPipe(createCashbookEntrySchema)) body: any,
    @CurrentUser() user: RequestUser,
  ) {
    return this.service.createCashbookEntry(body, user.userId);
  }

  @Patch('accounts/cashbook/:id')
  @RequirePermission(PERMISSIONS.ACCOUNTS_LEDGER_MANAGE)
  updateCashbookEntry(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(createCashbookEntrySchema)) body: any,
  ) {
    return this.service.updateCashbookEntry(id, body);
  }

  @Delete('accounts/cashbook/:id')
  @RequirePermission(PERMISSIONS.ACCOUNTS_LEDGER_MANAGE)
  deleteCashbookEntry(@Param('id') id: string) {
    return this.service.deleteCashbookEntry(id);
  }

  // Exams & Results
  @Get('exams')
  @RequirePermission(PERMISSIONS.EXAMS_SETUP_VIEW)
  listExams() {
    return this.service.listExams();
  }

  @Post('exams')
  @RequirePermission(PERMISSIONS.EXAMS_SETUP_MANAGE)
  createExam(@Body(new ZodValidationPipe(createExamSchema)) body: any) {
    return this.service.createExam(body);
  }

  @Patch('exams/:id')
  @RequirePermission(PERMISSIONS.EXAMS_SETUP_MANAGE)
  updateExam(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(createExamSchema)) body: any,
  ) {
    return this.service.updateExam(id, body);
  }

  @Patch('exams/:id/publish')
  @RequirePermission(PERMISSIONS.EXAMS_RESULT_PUBLISH)
  togglePublish(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(publishExamSchema)) body: { isPublished: boolean },
    @CurrentUser() user: RequestUser,
  ) {
    return this.service.toggleExamPublish(id, body.isPublished, user.userId);
  }

  @Get('exams/:id/marks')
  @RequirePermission(PERMISSIONS.EXAMS_SETUP_VIEW)
  getMarksSheet(
    @CurrentUser() user: RequestUser,
    @Param('id') examId: string,
    @Query('sectionId') sectionId: string,
    @Query('subjectId') subjectId: string,
  ) {
    return this.service.getExamMarksSheet(user, examId, sectionId, subjectId);
  }

  @Post('exams/:id/marks/bulk')
  @RequirePermission(PERMISSIONS.EXAMS_MARKS_ENTER)
  saveMarksBulk(
    @CurrentUser() user: RequestUser,
    @Param('id') examId: string,
    @Body(new ZodValidationPipe(bulkMarksSchema)) body: any,
  ) {
    return this.service.saveMarksBulk(user, { ...body, examId });
  }

  @Get('exams/student/:studentId/report')
  @RequirePermission(PERMISSIONS.EXAMS_RESULT_VIEW)
  getStudentReport(@CurrentUser() user: RequestUser, @Param('studentId') studentId: string) {
    return this.service.getStudentPublishedReports(user, studentId);
  }

  // HR / Staff
  @Get('staff')
  @RequirePermission(PERMISSIONS.HR_STAFF_VIEW)
  listStaff() {
    return this.service.listStaff();
  }

  @Get('staff/role-options')
  @RequirePermission(PERMISSIONS.HR_STAFF_MANAGE)
  listStaffRoleOptions() {
    return this.service.listStaffRoleOptions();
  }

  @Post('staff')
  @RequirePermission(PERMISSIONS.HR_STAFF_MANAGE)
  createStaff(
    @Body(new ZodValidationPipe(createStaffSchema)) body: any,
    @CurrentUser() user: RequestUser,
  ) {
    return this.service.createStaff(body, user.userId);
  }
}
