export const PERMISSIONS = {
  // Dashboard
  DASHBOARD_EXECUTIVE_VIEW: 'dashboard.executive.view',
  DASHBOARD_ACADEMIC_VIEW: 'dashboard.academic.view',
  DASHBOARD_FINANCE_VIEW: 'dashboard.finance.view',
  DASHBOARD_TEACHER_VIEW: 'dashboard.teacher.view',
  DASHBOARD_GATE_VIEW: 'dashboard.gate.view',
  DASHBOARD_PARENT_VIEW: 'dashboard.parent.view',
  DASHBOARD_STUDENT_VIEW: 'dashboard.student.view',

  // Academics
  ACADEMIC_STRUCTURE_VIEW: 'academic.structure.view',
  ACADEMIC_STRUCTURE_MANAGE: 'academic.structure.manage',
  ACADEMIC_ROUTINE_VIEW: 'academic.routine.view',
  ACADEMIC_ROUTINE_MANAGE: 'academic.routine.manage',

  // Students & Safety
  STUDENTS_PROFILE_VIEW: 'students.profile.view',
  STUDENTS_PROFILE_CREATE: 'students.profile.create',
  STUDENTS_PROFILE_EDIT: 'students.profile.edit',
  STUDENTS_PROFILE_DELETE: 'students.profile.delete',
  STUDENTS_PROFILE_EXPORT: 'students.profile.export',
  STUDENTS_DOC_PRINT: 'students.doc.print',
  STUDENTS_PICKUP_VIEW: 'students.pickup.view',
  STUDENTS_PICKUP_MANAGE: 'students.pickup.manage',
  STUDENTS_PICKUP_VERIFY: 'students.pickup.verify',

  // Parent Link & Student Portal Control
  PARENTS_CLAIM_CODE_GENERATE: 'parents.claim_code.generate',
  PARENTS_LINK_REQUEST_VIEW: 'parents.link_request.view',
  PARENTS_LINK_REQUEST_APPROVE: 'parents.link_request.approve',
  STUDENT_PORTAL_CONTROL_MANAGE: 'student_portal.control.manage',
  STUDENT_PORTAL_CONTROL_OVERRIDE: 'student_portal.control.override',

  // Attendance
  ATTENDANCE_STUDENT_MARK: 'attendance.student.mark',
  ATTENDANCE_STUDENT_VIEW: 'attendance.student.view',
  ATTENDANCE_STUDENT_EDIT_PAST: 'attendance.student.edit_past',
  ATTENDANCE_CARE_LOG_MANAGE: 'attendance.care_log.manage',

  // Homework / Learning
  DIARY_HOMEWORK_VIEW: 'diary.homework.view',
  DIARY_HOMEWORK_MANAGE: 'diary.homework.manage',
  DIARY_MATERIALS_VIEW: 'diary.materials.view',
  DIARY_MATERIALS_MANAGE: 'diary.materials.manage',

  // Exams & Results
  EXAMS_SETUP_VIEW: 'exams.setup.view',
  EXAMS_SETUP_MANAGE: 'exams.setup.manage',
  EXAMS_MARKS_ENTER: 'exams.marks.enter',
  EXAMS_MARKS_EDIT_AFTER_PUBLISH: 'exams.marks.edit_after_publish',
  EXAMS_RESULT_VIEW: 'exams.result.view',
  EXAMS_RESULT_PUBLISH: 'exams.result.publish',
  EXAMS_PROMOTION_RUN: 'exams.promotion.run',

  // Fees & Accounts
  FEES_STRUCTURE_MANAGE: 'fees.structure.manage',
  FEES_INVOICE_VIEW: 'fees.invoice.view',
  FEES_INVOICE_GENERATE: 'fees.invoice.generate',
  FEES_PAYMENT_COLLECT: 'fees.payment.collect',
  FEES_PAYMENT_VOID: 'fees.payment.void',
  FEES_WAIVER_REQUEST: 'fees.waiver.request',
  FEES_WAIVER_APPROVE: 'fees.waiver.approve',
  ACCOUNTS_LEDGER_VIEW: 'accounts.ledger.view',
  ACCOUNTS_LEDGER_MANAGE: 'accounts.ledger.manage',

  // HR & Payroll
  HR_STAFF_VIEW: 'hr.staff.view',
  HR_STAFF_MANAGE: 'hr.staff.manage',
  HR_LEAVE_APPROVE: 'hr.leave.approve',
  HR_PAYROLL_PREPARE: 'hr.payroll.prepare',
  HR_PAYROLL_APPROVE: 'hr.payroll.approve',
  HR_SELF_VIEW: 'hr.self.view',

  // Communication & CMS
  COMMS_NOTICE_VIEW: 'comms.notice.view',
  COMMS_NOTICE_MANAGE: 'comms.notice.manage',
  COMMS_GALLERY_VIEW: 'comms.gallery.view',
  COMMS_GALLERY_MANAGE: 'comms.gallery.manage',
  COMMS_LEAVE_SUBMIT: 'comms.leave.submit',
  COMMS_LEAVE_APPROVE: 'comms.leave.approve',
  CMS_WEBSITE_MANAGE: 'cms.website.manage',
  CMS_INQUIRY_MANAGE: 'cms.inquiry.manage',
  CMS_ADMISSION_VIEW: 'cms.admission.view',
  CMS_ADMISSION_MANAGE: 'cms.admission.manage',

  // RBAC & Audit
  RBAC_ROLE_VIEW: 'rbac.role.view',
  RBAC_ROLE_MANAGE: 'rbac.role.manage',
  RBAC_USER_MANAGE: 'rbac.user.manage',
  AUDIT_LOG_VIEW: 'audit.log.view',
} as const;

export type PermissionCode = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];
