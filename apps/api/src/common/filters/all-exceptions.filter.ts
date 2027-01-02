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
      const prismaErr = exception as { code?: string; meta?: { target?: string | string[] } };
      const code = prismaErr.code;
      const targetRaw = prismaErr.meta?.target;
      const targetStr = Array.isArray(targetRaw) ? targetRaw.join('_') : String(targetRaw || '');

      // Cleanly map common Prisma error codes without leaking DB internals
      if (code === 'P2002') {
        status = HttpStatus.CONFLICT;
        if (/sections/i.test(targetStr)) {
          message = 'This section already exists for the selected version, shift, and class level.';
        } else if (/subjects.*code/i.test(targetStr) || /code/i.test(targetStr)) {
          message = 'A record with this code already exists. Please choose a unique code.';
        } else if (/email/i.test(targetStr)) {
          message = 'This email address is already registered.';
        } else if (/phone/i.test(targetStr)) {
          message = 'This mobile number is already registered.';
        } else if (/payroll/i.test(targetStr) || /monthPeriod/i.test(targetStr)) {
          message = 'A payroll record already exists for this staff member and month.';
        } else if (/studentCode/i.test(targetStr)) {
          message = 'A student with this Student ID already exists.';
        } else {
          message = 'A duplicate record already exists. Please check the fields and try again.';
        }
      } else if (code === 'P2025') {
        status = HttpStatus.NOT_FOUND;
        message = 'Requested record not found.';
      } else if (code === 'P2003') {
        status = HttpStatus.CONFLICT;
        message = 'This record is linked to other data and cannot be modified or deleted.';
      } else if (code === 'P2000') {
        status = HttpStatus.BAD_REQUEST;
        message = 'One of the submitted values is too long. Please shorten it and try again.';
      }
    }

    if (status >= 500) {
      this.logger.error(`${req.method} ${req.url} -> ${status}`, (exception as Error)?.stack);
    } else if (status === 404 && !req.url.includes('favicon')) {
      this.logger.warn(`${req.method} ${req.url} -> 404 (${Array.isArray(message) ? message.join('; ') : message})`);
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
