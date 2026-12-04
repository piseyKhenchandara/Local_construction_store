import { hashPassword, verifyPassword } from './password';

describe('password hashing', () => {
  it('accepts the correct password', () => {
    const stored = hashPassword('correct horse battery staple');
    expect(verifyPassword('correct horse battery staple', stored)).toBe(true);
  });

  it('rejects the wrong password', () => {
    const stored = hashPassword('correct horse battery staple');
    expect(verifyPassword('wrong password', stored)).toBe(false);
  });

  it('produces a different hash each time thanks to the random salt', () => {
    const first = hashPassword('same-password');
    const second = hashPassword('same-password');
    expect(first).not.toBe(second);
    expect(verifyPassword('same-password', first)).toBe(true);
    expect(verifyPassword('same-password', second)).toBe(true);
  });

  it('rejects malformed stored values instead of throwing', () => {
    expect(verifyPassword('anything', 'not-a-hash')).toBe(false);
    expect(verifyPassword('anything', '')).toBe(false);
    expect(verifyPassword('anything', ':')).toBe(false);
    expect(verifyPassword('anything', 'abc:def')).toBe(false);
  });

  it('never stores the plain password', () => {
    const stored = hashPassword('plain-text-secret');
    expect(stored).not.toContain('plain-text-secret');
  });
});
