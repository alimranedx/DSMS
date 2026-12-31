import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'An unexpected error occurred';
    let issues: unknown;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body = exception.getResponse();
      if (typeof body === 'string') {
        message = body;
      } else if (body && typeof body === 'object') {
        const b = body as { message?: string | string[]; issues?: unknown };
        message = b.message ?? exception.message;
        issues = b.issues;
      }
    } else if (exception && typeof exception === 'object' && 'code' in exception) {
      const code = (exception as { code?: string }).code;
      // Cleanly map common Prisma error codes without leaking DB internals
      if (code === 'P2002') {
        status = HttpStatus.CONFLICT;
        message = 'A record with this unique value already exists';
      } else if (code === 'P2025') {
        status = HttpStatus.NOT_FOUND;
        message = 'Requested record not found';
      }
    }

    if (status >= 500) {
      this.logger.error(`${req.method} ${req.url} -> ${status}`, (exception as Error)?.stack);
    }

    res.status(status).json({
      statusCode: status,
      message,
      ...(issues ? { issues } : {}),
      path: req.url,
      timestamp: new Date().toISOString(),
    });
  }
}
