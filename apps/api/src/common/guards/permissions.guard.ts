import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { REQUIRED_PERMISSIONS_KEY } from '../decorators/require-permission.decorator';
import type { RequestUser } from '../decorators/current-user.decorator';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<string[]>(REQUIRED_PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required || required.length === 0) return true;

    const request = context.switchToHttp().getRequest();
    const user = request.user as RequestUser | undefined;
    if (!user) {
      throw new ForbiddenException('Missing authenticated user context');
    }

    // SUPER_ADMIN always holds full access
    if (user.activeRoleCode === 'SUPER_ADMIN') {
      return true;
    }

    const permSet = new Set(user.effectivePermissions);
    const hasAll = required.every((perm) => permSet.has(perm));
    if (!hasAll) {
      throw new ForbiddenException(`Missing required permission: ${required.join(', ')}`);
    }

    return true;
  }
}
