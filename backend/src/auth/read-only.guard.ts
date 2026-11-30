import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import type { Request } from 'express';

const READ_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/** Pages a demo visitor must not see at all (they list staff accounts and emails). */
const STAFF_ONLY_PATHS = ['/users', '/admin/users'];

/**
 * Runs after JwtAuthGuard. Only ADMIN accounts may change data; anyone else who is
 * logged in (the DEMO role, or an old token without a role) gets read-only access.
 * Public routes have no user and are not affected.
 */
@Injectable()
export class ReadOnlyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context
      .switchToHttp()
      .getRequest<Request & { user?: { role?: string } }>();
    const user = req.user;
    if (!user || user.role === 'ADMIN') return true;

    const path = req.path.replace(/\/+$/, '');
    if (STAFF_ONLY_PATHS.some((p) => path === p || path.startsWith(p + '/'))) {
      throw new ForbiddenException('This page is not available in the demo.');
    }
    if (!READ_METHODS.has(req.method)) {
      throw new ForbiddenException(
        'This is a demo account, so changes are switched off. You can look around freely.',
      );
    }
    return true;
  }
}
