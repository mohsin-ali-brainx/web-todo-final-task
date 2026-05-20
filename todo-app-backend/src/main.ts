import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { RedisIoAdapter } from './common/adapters/redis-io.adapter';
import { APP_CONFIG, CORS_CONFIG } from './common/constants';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import { createValidationPipe } from './common/pipes/validation.pipe';
import { getCorsOrigins } from './config/cors.config';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  const configService = app.get(ConfigService);
  const corsOrigins = getCorsOrigins(configService);
  const nodeEnv = configService.get<string>('NODE_ENV', 'development');

  app.enableCors({
    origin:
      corsOrigins.length > 0
        ? corsOrigins
        : [...CORS_CONFIG.ALLOWED_ORIGINS],
    credentials: CORS_CONFIG.CREDENTIALS,
  });

  const redisIoAdapter = new RedisIoAdapter(app, configService);
  await redisIoAdapter.connectToRedis();
  app.useWebSocketAdapter(redisIoAdapter);

  app.setGlobalPrefix(APP_CONFIG.API_PREFIX);
  app.enableShutdownHooks();

  app.useGlobalPipes(createValidationPipe());
  app.useGlobalFilters(new GlobalExceptionFilter(configService));

  if (nodeEnv !== 'production') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle(APP_CONFIG.APP_NAME)
      .setVersion(APP_CONFIG.API_VERSION)
      .addBearerAuth()
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup(APP_CONFIG.SWAGGER_PATH, app, document);
  }

  const port = configService.get<number>('PORT', APP_CONFIG.DEFAULT_PORT);
  await app.listen(port);
}

void bootstrap();
