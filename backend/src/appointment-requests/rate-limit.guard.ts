import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import type { Request } from 'express';

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_REQUESTS = 5; // per visitor, per window

/**
 * Remembers successful booking requests per visitor (IP address), in memory.
 * Resets when the server restarts; enough for a single-server clinic app.
 */
@Injectable()
export class BookingRateLimiter {
  private readonly hits = new Map<string, number[]>();

  private recent(key: string, now: number) {
    return (this.hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  }

  isLimited(key: string): boolean {
    return this.recent(key, Date.now()).length >= MAX_REQUESTS;
  }

  /** Called only after a request was saved, so typos and invalid forms don't count. */
  record(key: string) {
    const now = Date.now();
    this.hits.set(key, [...this.recent(key, now), now]);

    if (this.hits.size > 5000) {
      for (const [k, times] of this.hits) {
        if (times.every((t) => now - t >= WINDOW_MS)) this.hits.delete(k);
      }
    }
  }
}

/** Blocks the public booking form after 5 saved requests from one visitor in 15 minutes. */
@Injectable()
export class BookingRateLimitGuard implements CanActivate {
  constructor(private readonly limiter: BookingRateLimiter) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request>();
    if (this.limiter.isLimited(req.ip ?? 'unknown')) {
      throw new HttpException(
        'Too many booking requests. Please try again later or call the clinic.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    return true;
  }
}
