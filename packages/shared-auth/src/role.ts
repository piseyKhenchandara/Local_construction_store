export const ADMIN_ROLE = 'ADMIN';

export interface AuthenticatedUser {
  id: string;
  role: string;
}

export function isAdmin(user?: AuthenticatedUser | null): boolean {
  return user?.role === ADMIN_ROLE;
}
