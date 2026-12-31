import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  createRoleSchema,
  PERMISSIONS,
  reviewParentLinkSchema,
  updateRolePermissionsSchema,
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
}
