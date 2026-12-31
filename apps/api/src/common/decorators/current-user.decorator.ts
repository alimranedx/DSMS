import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { ScopeType } from '@ais/shared';

export interface RequestUser {
  userId: string;
  accountType: 'STAFF' | 'PARENT' | 'STUDENT';
  activeRoleCode: string;
  permissionVersion: number;
  effectivePermissions: string[];
  scopes: Array<{ scopeType: ScopeType; scopeRefId: string | null; roleCode: string }>;
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): RequestUser => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
