import { ADMIN_ROLE, isAdmin } from './role';

describe('isAdmin', () => {
  it('returns true for the admin role', () => {
    expect(isAdmin({ id: 'admin', role: ADMIN_ROLE })).toBe(true);
  });

  it('returns false for any other role', () => {
    expect(isAdmin({ id: 'user-1', role: 'USER' })).toBe(false);
  });

  it('returns false when role casing differs', () => {
    expect(isAdmin({ id: 'x', role: 'admin' })).toBe(false);
  });

  it('returns false when the user is missing', () => {
    expect(isAdmin(undefined)).toBe(false);
    expect(isAdmin(null)).toBe(false);
  });
});
