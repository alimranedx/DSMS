import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

export interface AuditLogInput {
  actorUserId?: string | null;
  action: string;
  targetType: string;
  targetId?: string | null;
  beforeJson?: unknown;
  afterJson?: unknown;
  ipAddress?: string | null;
}

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async log(entry: AuditLogInput): Promise<void> {
    await this.prisma.auditLog.create({
      data: {
        actorUserId: entry.actorUserId ?? null,
        action: entry.action,
        targetType: entry.targetType,
        targetId: entry.targetId ?? null,
        beforeJson:
          entry.beforeJson !== undefined
            ? (entry.beforeJson as Prisma.InputJsonValue)
            : Prisma.JsonNull,
        afterJson:
          entry.afterJson !== undefined
            ? (entry.afterJson as Prisma.InputJsonValue)
            : Prisma.JsonNull,
        ipAddress: entry.ipAddress ?? null,
      },
    });
  }
}
