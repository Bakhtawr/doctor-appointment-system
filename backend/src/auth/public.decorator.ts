import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/** Marks a route as reachable without a login. Every other route requires a valid JWT. */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
