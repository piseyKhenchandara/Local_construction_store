import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

const SALT_BYTES = 16;
const KEY_LENGTH = 64;
const SEPARATOR = ':';
const PARTS = 2;

/**
 * Hashes a password with scrypt from the Node standard library, so no extra
 * dependency is needed. Format: `salt:derivedKey`, both hex.
 */
export function hashPassword(password: string): string {
  const salt = randomBytes(SALT_BYTES);
  const derived = scryptSync(password, salt, KEY_LENGTH);
  return `${salt.toString('hex')}${SEPARATOR}${derived.toString('hex')}`;
}

/**
 * Verifies a password in constant time. A malformed stored value is treated as
 * a failed match rather than throwing, so a corrupted row cannot crash login.
 */
export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(SEPARATOR);
  if (parts.length !== PARTS) return false;

  const [saltHex, keyHex] = parts;
  if (!saltHex || !keyHex) return false;

  let expected: Buffer;
  try {
    expected = Buffer.from(keyHex, 'hex');
  } catch {
    return false;
  }
  if (expected.length !== KEY_LENGTH) return false;

  const actual = scryptSync(password, Buffer.from(saltHex, 'hex'), KEY_LENGTH);
  return timingSafeEqual(actual, expected);
}
