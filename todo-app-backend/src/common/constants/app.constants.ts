export const APP_CONFIG = {
  API_PREFIX: 'api',
  API_VERSION: '1.0',
  APP_NAME: 'Todo App API',
  DEFAULT_PORT: 3000,
  SWAGGER_PATH: 'api/docs',
} as const;

export const CORS_CONFIG = {
  ALLOWED_ORIGINS: ['http://localhost:5173', 'http://localhost:3000'],
  CREDENTIALS: true,
} as const;

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100,
} as const;
