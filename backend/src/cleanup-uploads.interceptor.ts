import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { unlink } from 'fs/promises';
import { catchError, throwError } from 'rxjs';

/**
 * Multer saves uploaded files before the request is validated. If the request then fails
 * (invalid form, duplicate CNIC, ...), delete those files so rejected uploads do not pile up.
 */
@Injectable()
export class CleanupUploadsInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler) {
    const req = context.switchToHttp().getRequest();
    return next.handle().pipe(
      catchError((err) => {
        const files: Express.Multer.File[] = [];
        if (req.file) files.push(req.file);
        if (Array.isArray(req.files)) files.push(...req.files);
        else if (req.files)
          Object.values(
            req.files as Record<string, Express.Multer.File[]>,
          ).forEach((l) => files.push(...l));

        for (const f of files) {
          if (f?.path) unlink(f.path).catch(() => {});
        }
        return throwError(() => err);
      }),
    );
  }
}
