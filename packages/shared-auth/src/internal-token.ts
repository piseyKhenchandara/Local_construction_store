import { timingSafeEqual } from 'node:crypto';

export const INTERNAL_TOKEN_ENV = 'INTERNAL_API_TOKEN';
export const INTERNAL_TOKEN_HEADER = 'x-internal-token';

/**
 * Constant-time comparison so a caller cannot learn the token by measuring
 * how long the rejection takes.
 */
export function isInternalTokenValid(provided: string | undefined, expected: string): boolean {
  if (!provided) return false;
  const providedBuffer = Buffer.from(provided);
  const expectedBuffer = Buffer.from(expected);
  if (providedBuffer.length !== expectedBuffer.length) return false;
  return timingSafeEqual(providedBuffer, expectedBuffer);
}
