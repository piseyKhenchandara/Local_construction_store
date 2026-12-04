import { requireEnv } from './env';

describe('requireEnv', () => {
  afterEach(() => {
    delete process.env.LC_TEST_PRESENT;
    delete process.env.LC_TEST_BLANK;
  });

  it('returns the configured value', () => {
    process.env.LC_TEST_PRESENT = 'secret-value';
    expect(requireEnv('LC_TEST_PRESENT')).toBe('secret-value');
  });

  it('throws when the variable is unset', () => {
    expect(() => requireEnv('LC_TEST_ABSENT')).toThrow(
      'Missing required environment variable: LC_TEST_ABSENT',
    );
  });

  it('throws when the variable is blank', () => {
    process.env.LC_TEST_BLANK = '   ';
    expect(() => requireEnv('LC_TEST_BLANK')).toThrow(
      'Missing required environment variable: LC_TEST_BLANK',
    );
  });
});
