import { Body, Controller, Get, Param, Patch, Post, Put, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  adminCreateUserSchema,
  adminResetPasswordSchema,
  adminUpdateUserOverridesSchema,
  adminUpdateUserRolesSchema,
  adminUpdateUserSchema,
  adminUpdateUserScopesSchema,
  adminUpdateUserStatusSchema,
  createRoleSchema,
  PERMISSIONS,
  reviewParentLinkSchema,
  updateRolePermissionsSchema,
  type AdminCreateUserInput,
  type AdminResetPasswordInput,
  type AdminUpdateUserInput,
  type AdminUpdateUserOverridesInput,
  type AdminUpdateUserRolesInput,
  type AdminUpdateUserScopesInput,
  type AdminUpdateUserStatusInput,
  type CreateRoleInput,
  type ReviewParentLinkInput,
  type UpdateRolePermissionsInput,
} from '@ais/shared';
import { RbacService } from './rbac.service';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { CurrentUser, type RequestUser } from '../../common/decorators/current-user.decorator';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';

@ApiTags('RBAC & Verification')
@ApiBearerAuth()
@Controller('rbac')
export class RbacController {
  constructor(private readonly rbacService: RbacService) {}

  @Get('roles')
  @RequirePermission(PERMISSIONS.RBAC_ROLE_VIEW)
  listRoles() {
    return this.rbacService.listRoles();
  }

  @Get('permissions')
  @RequirePermission(PERMISSIONS.RBAC_ROLE_VIEW)
  listPermissions() {
    return this.rbacService.listPermissions();
  }

  @Post('roles')
  @RequirePermission(PERMISSIONS.RBAC_ROLE_MANAGE)
  createRole(
    @Body(new ZodValidationPipe(createRoleSchema)) body: CreateRoleInput,
    @CurrentUser() user: RequestUser,
  ) {
    return this.rbacService.createRole(body, user.userId);
  }

  @Patch('roles/:roleId/permissions')
  @RequirePermission(PERMISSIONS.RBAC_ROLE_MANAGE)
  updateRolePermissions(
    @Param('roleId') roleId: string,
    @Body(new ZodValidationPipe(updateRolePermissionsSchema)) body: UpdateRolePermissionsInput,
    @CurrentUser() user: RequestUser,
  ) {
    return this.rbacService.updateRolePermissions(roleId, body.permissionCodes, user.userId);
  }

  @Get('parent-link-requests')
  @RequirePermission(PERMISSIONS.PARENTS_LINK_REQUEST_VIEW)
  listParentLinkRequests(@Query('status') status?: 'PENDING' | 'APPROVED' | 'REJECTED') {
    return this.rbacService.listParentLinkRequests(status);
  }

  @Patch('parent-link-requests/:id')
  @RequirePermission(PERMISSIONS.PARENTS_LINK_REQUEST_APPROVE)
  reviewParentLinkRequest(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(reviewParentLinkSchema)) body: ReviewParentLinkInput,
    @CurrentUser() user: RequestUser,
  ) {
    return this.rbacService.reviewParentLinkRequest(id, body, user.userId);
  }

  @Post('students/:studentId/claim-code')
  @RequirePermission(PERMISSIONS.PARENTS_CLAIM_CODE_GENERATE)
  generateClaimCode(
    @Param('studentId') studentId: string,
    @CurrentUser() user: RequestUser,
  ) {
    return this.rbacService.generateClaimCode(studentId, user.userId);
  }

  @Get('audit-logs')
  @RequirePermission(PERMISSIONS.AUDIT_LOG_VIEW)
  listAuditLogs(@Query('limit') limit?: string) {
    return this.rbacService.listAuditLogs(limit ? Number(limit) : 50);
  }

  // ============================================================
  // USER MANAGEMENT & RBAC ROLE / SCOPE / OVERRIDE ASSIGNMENT
  // ============================================================

  @Get('scope-options')
  @RequirePermission(PERMISSIONS.RBAC_USER_MANAGE)
  getScopeOptions() {
    return this.rbacService.getScopeOptions();
  }

  @Get('users')
  @RequirePermission(PERMISSIONS.RBAC_USER_MANAGE)
  listUsers(
    @Query('search') search?: string,
    @Query('accountType') accountType?: 'STAFF' | 'PARENT' | 'STUDENT',
    @Query('roleCode') roleCode?: string,
    @Query('status') status?: 'active' | 'inactive',
  ) {
    return this.rbacService.listUsers({ search, accountType, roleCode, status });
  }

  @Get('users/:userId')
  @RequirePermission(PERMISSIONS.RBAC_USER_MANAGE)
  getUserById(@Param('userId') userId: string) {
    return this.rbacService.getUserById(userId);
  }

  @Post('users')
  @RequirePermission(PERMISSIONS.RBAC_USER_MANAGE)
  createUser(
    @Body(new ZodValidationPipe(adminCreateUserSchema)) body: AdminCreateUserInput,
    @CurrentUser() user: RequestUser,
  ) {
    return this.rbacService.createUser(body, user);
  }

  @Patch('users/:userId')
  @RequirePermission(PERMISSIONS.RBAC_USER_MANAGE)
  updateUser(
    @Param('userId') userId: string,
    @Body(new ZodValidationPipe(adminUpdateUserSchema)) body: AdminUpdateUserInput,
    @CurrentUser() user: RequestUser,
  ) {
    return this.rbacService.updateUser(userId, body, user);
  }

  @Patch('users/:userId/status')
  @RequirePermission(PERMISSIONS.RBAC_USER_MANAGE)
  updateUserStatus(
    @Param('userId') userId: string,
    @Body(new ZodValidationPipe(adminUpdateUserStatusSchema)) body: AdminUpdateUserStatusInput,
    @CurrentUser() user: RequestUser,
  ) {
    return this.rbacService.updateUserStatus(userId, body.isActive, user);
  }

  @Post('users/:userId/reset-password')
  @RequirePermission(PERMISSIONS.RBAC_USER_MANAGE)
  resetUserPassword(
    @Param('userId') userId: string,
    @Body(new ZodValidationPipe(adminResetPasswordSchema)) body: AdminResetPasswordInput,
    @CurrentUser() user: RequestUser,
  ) {
    return this.rbacService.resetUserPassword(userId, body.newPassword, user);
  }

  @Put('users/:userId/roles')
  @RequirePermission(PERMISSIONS.RBAC_USER_MANAGE)
  updateUserRoles(
    @Param('userId') userId: string,
    @Body(new ZodValidationPipe(adminUpdateUserRolesSchema)) body: AdminUpdateUserRolesInput,
    @CurrentUser() user: RequestUser,
  ) {
    return this.rbacService.updateUserRoles(userId, body, user);
  }

  @Put('users/:userId/scopes')
  @RequirePermission(PERMISSIONS.RBAC_USER_MANAGE)
  updateUserScopes(
    @Param('userId') userId: string,
    @Body(new ZodValidationPipe(adminUpdateUserScopesSchema)) body: AdminUpdateUserScopesInput,
    @CurrentUser() user: RequestUser,
  ) {
    return this.rbacService.updateUserScopes(userId, body, user);
  }

  @Put('users/:userId/overrides')
  @RequirePermission(PERMISSIONS.RBAC_USER_MANAGE)
  updateUserOverrides(
    @Param('userId') userId: string,
    @Body(new ZodValidationPipe(adminUpdateUserOverridesSchema)) body: AdminUpdateUserOverridesInput,
    @CurrentUser() user: RequestUser,
  ) {
    return this.rbacService.updateUserOverrides(userId, body, user);
  }
}
