import { ConfigService } from '@nestjs/config';

export function getCorsOrigins(configService: ConfigService): string[] {
  const corsOrigins = configService.get<string>('CORS_ORIGINS');
  if (corsOrigins) {
    return corsOrigins
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean);
  }

  const frontendUrl = configService.getOrThrow<string>('FRONTEND_URL');
  return [frontendUrl];
}
