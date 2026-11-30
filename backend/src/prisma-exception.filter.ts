import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { Response } from 'express';

/**
 * Prisma errors otherwise reach the client as "500 Internal server error".
 * The common ones are caused by the request, so answer them with a 4xx and a readable message.
 */
@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(PrismaExceptionFilter.name);

  catch(error: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();

    const fields = this.fields(error);
    let status: number;
    let message: string;

    switch (error.code) {
      case 'P2002':
        status = HttpStatus.CONFLICT;
        message = fields
          ? `${fields} is already registered.`
          : 'This record already exists.';
        break;
      case 'P2025':
        status = HttpStatus.NOT_FOUND;
        message = 'Record not found.';
        break;
      case 'P2003':
        status = HttpStatus.BAD_REQUEST;
        message =
          'This record is linked to other records (for example appointments), or a linked record does not exist.';
        break;
      default:
        this.logger.error(error.message, error.stack);
        status = HttpStatus.INTERNAL_SERVER_ERROR;
        message = 'Internal server error';
    }

    res.status(status).json({ statusCode: status, message });
  }

  private fields(error: Prisma.PrismaClientKnownRequestError): string | null {
    const meta = error.meta as Record<string, any> | undefined;
    const target =
      meta?.target ?? meta?.driverAdapterError?.cause?.constraint?.fields;
    if (Array.isArray(target)) return target.join(', ');
    if (typeof target === 'string') return target;

    // With the pg driver adapter only the index name is given, e.g. "Patient_mobileNumber_key".
    const index: unknown = meta?.driverAdapterError?.cause?.constraint?.index;
    const match =
      typeof index === 'string' ? /^[^_]+_(.+)_key$/.exec(index) : null;
    return match ? match[1].replace(/_/g, ', ') : null;
  }
}
