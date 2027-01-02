import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { rateLimitMiddleware } from './common/middleware/rate-limit.middleware';
import { getJwtAccessSecret } from './common/config/security.config';

async function bootstrap() {
  // Fail fast in production if JWT secrets are missing or still set to dev defaults
  getJwtAccessSecret();

  const app = await NestFactory.create(AppModule);

  const isProd = process.env.NODE_ENV === 'production';
  if (isProd) {
    app.getHttpAdapter().getInstance().set('trust proxy', 1);
  }

  const apiPrefix = process.env.API_PREFIX || 'api/v1';
  app.setGlobalPrefix(apiPrefix);

  app.enableCors({
    origin: (process.env.CORS_ORIGIN || 'http://localhost:3000').split(','),
    credentials: true,
  });

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cookieParser());
  app.use(rateLimitMiddleware);
  app.useGlobalFilters(new AllExceptionsFilter());

  // Expose Swagger docs only outside production (unless explicitly enabled)
  if (!isProd || process.env.ENABLE_SWAGGER === 'true') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('Advance International School API')
      .setDescription(
        'API-first school management backend (Play–Class 5, Bangla & English Version, Dynamic RBAC, Record-Level Scopes, Parent Verification, Parent-Controlled Student Portal).',
      )
      .setVersion('0.2.0')
      .addBearerAuth()
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup(`${apiPrefix}/docs`, app, document);
  }

  const port = Number(process.env.PORT || 4000);
  await app.listen(port);
  console.log(`AIS API running on http://localhost:${port}/${apiPrefix}`);
  if (!isProd || process.env.ENABLE_SWAGGER === 'true') {
    console.log(`Swagger docs: http://localhost:${port}/${apiPrefix}/docs`);
  }
}

bootstrap();
