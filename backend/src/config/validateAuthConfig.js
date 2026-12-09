const validateAuthConfig = ({ jwt }) => {
  const missing = [
    ['JWT_SECRET', jwt.secret],
    ['JWT_REFRESH_SECRET', jwt.refreshSecret],
  ]
    .filter(([, value]) => typeof value !== 'string' || value.trim() === '')
    .map(([name]) => name);

  if (missing.length > 0) {
    throw new Error(`Missing required environment variable(s): ${missing.join(', ')}`);
  }
};

module.exports = validateAuthConfig;
