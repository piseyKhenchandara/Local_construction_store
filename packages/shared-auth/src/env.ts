/**
 * Reads a required environment variable and fails fast when it is missing.
 * Services must never start with a blank secret, so the failure happens at
 * construction time rather than on the first request.
 */
export function requireEnv(name: string): string {
  const value = process.env[name];
  if (value === undefined || value.trim() === '') {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}
