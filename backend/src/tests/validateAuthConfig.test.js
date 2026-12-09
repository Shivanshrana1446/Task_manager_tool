const validateAuthConfig = require('../config/validateAuthConfig');

describe('validateAuthConfig', () => {
  it('reports the names of missing JWT secrets without exposing values', () => {
    expect(() => validateAuthConfig({ jwt: { secret: '', refreshSecret: undefined } })).toThrow(
      'JWT_SECRET, JWT_REFRESH_SECRET'
    );
  });

  it('accepts configured access and refresh secrets', () => {
    expect(() =>
      validateAuthConfig({
        jwt: { secret: 'access-test-secret', refreshSecret: 'refresh-test-secret' },
      })
    ).not.toThrow();
  });
});
