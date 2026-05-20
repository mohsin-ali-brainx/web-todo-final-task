import * as Joi from 'joi';
import { TOKEN_EXPIRY } from '../common/constants';

export const envValidationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),
  PORT: Joi.number().default(3000),
  DATABASE_URL: Joi.string().required(),
  JWT_SECRET: Joi.string().min(32).required(),
  JWT_EXPIRES_IN: Joi.string().default(TOKEN_EXPIRY.ACCESS_TOKEN),
  JWT_REFRESH_SECRET: Joi.string().min(32).required(),
  JWT_REFRESH_EXPIRES_IN: Joi.string().default(TOKEN_EXPIRY.REFRESH_TOKEN),
  SMTP_HOST: Joi.string().required(),
  SMTP_PORT: Joi.number().required(),
  SMTP_USER: Joi.string().required(),
  SMTP_PASS: Joi.string().optional(),
  SMTP_PASSWORD: Joi.string().optional(),
  MAIL_FROM: Joi.string().optional(),
  SMTP_FROM: Joi.string().optional(),
  FRONTEND_URL: Joi.string().uri().required(),
  CORS_ORIGINS: Joi.string().optional(),
  REDIS_URL: Joi.string().uri().optional().allow(''),
  THROTTLE_TTL: Joi.number().default(60),
  THROTTLE_LIMIT: Joi.number().default(20),
})
  .custom((env, helpers) => {
    if (env.JWT_SECRET === env.JWT_REFRESH_SECRET) {
      return helpers.error('any.custom', {
        message: 'JWT_REFRESH_SECRET must differ from JWT_SECRET',
      });
    }
    if (!env.SMTP_PASS && !env.SMTP_PASSWORD) {
      return helpers.error('any.custom', {
        message: 'Either SMTP_PASS or SMTP_PASSWORD is required',
      });
    }
    if (!env.MAIL_FROM && !env.SMTP_FROM) {
      return helpers.error('any.custom', {
        message: 'Either MAIL_FROM or SMTP_FROM is required',
      });
    }
    return env;
  });
