export const SECURITY = {
  BCRYPT_ROUNDS: 12,
  JWT_ALGORITHM: 'HS256' as const,
} as const;

export const TOKEN_EXPIRY = {
  ACCESS_TOKEN: '15m',
  REFRESH_TOKEN: '7d',
  VERIFY_EMAIL_MS: 24 * 60 * 60 * 1000,
  RESET_PASSWORD_MS: 1 * 60 * 60 * 1000,
  VERIFY_EMAIL_LABEL: '24 hours',
  RESET_PASSWORD_LABEL: '1 hour',
} as const;

export const AUTH_HEADER = {
  BEARER_PREFIX: 'Bearer ',
} as const;

export const AUTH_THROTTLE = {
  SIGNUP: { limit: 5, ttl: 60000 },
  LOGIN: { limit: 10, ttl: 60000 },
  RESEND_VERIFICATION: { limit: 3, ttl: 60000 },
  FORGOT_PASSWORD: { limit: 5, ttl: 60000 },
  RESET_PASSWORD: { limit: 5, ttl: 60000 },
  REFRESH: { limit: 20, ttl: 60000 },
  LOGOUT: { limit: 20, ttl: 60000 },
} as const;
