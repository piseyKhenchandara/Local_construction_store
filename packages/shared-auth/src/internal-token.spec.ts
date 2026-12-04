import { isInternalTokenValid } from './internal-token';

describe('isInternalTokenValid', () => {
  const expected = 'service-token-value';

  it('accepts the exact token', () => {
    expect(isInternalTokenValid(expected, expected)).toBe(true);
  });

  it('rejects a different token of the same length', () => {
    expect(isInternalTokenValid('service-token-valuX', expected)).toBe(false);
  });

  it('rejects a token of a different length', () => {
    expect(isInternalTokenValid('short', expected)).toBe(false);
  });

  it('rejects a missing token', () => {
    expect(isInternalTokenValid(undefined, expected)).toBe(false);
    expect(isInternalTokenValid('', expected)).toBe(false);
  });
});
