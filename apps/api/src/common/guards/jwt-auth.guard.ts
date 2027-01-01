import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { PrismaService } from '../../modules/prisma/prisma.service';
import { RbacService } from '../../modules/rbac/rbac.service';
import { getJwtAccessSecret } from '../config/security.config';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
    private readonly rbacService: RbacService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const req = context.switchToHttp().getRequest<Request>();
    const token = this.extractToken(req);
    if (!token) {
      throw new UnauthorizedException('Authentication required');
    }

    let payload: { sub: string; activeRoleCode: string; pv: number };
    try {
      payload = await this.jwtService.verifyAsync(token, {
        secret: getJwtAccessSecret(),
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired access token');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, isActive: true, deletedAt: true, permissionVersion: true, accountType: true },
    });

    if (!user || !user.isActive || user.deletedAt) {
      throw new UnauthorizedException('Account is inactive or not found');
    }

    // Immediate permission invalidation if admin updated role/override
    if (user.permissionVersion !== payload.pv) {
      throw new UnauthorizedException('Permissions updated. Please refresh your session.');
    }

    const ctx = await this.rbacService.resolveUserAccess(
      user.id,
      payload.activeRoleCode,
      false,
      user.permissionVersion,
    );
    (req as Request & { user?: unknown }).user = {
      userId: user.id,
      accountType: user.accountType,
      activeRoleCode: ctx.activeRole.code,
      permissionVersion: user.permissionVersion,
      effectivePermissions: ctx.effectivePermissions,
      scopes: ctx.scopes,
    };

    return true;
  }

  private extractToken(req: Request): string | null {
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      return authHeader.slice(7).trim();
    }
    const cookieToken = req.cookies?.ais_access_token;
    return typeof cookieToken === 'string' && cookieToken.length > 0 ? cookieToken : null;
  }
}
