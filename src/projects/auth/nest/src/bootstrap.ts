import { Logger, ValidationPipe, VersioningType } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';

import { requestIdMiddleware } from './common/middleware/request-id.middleware.js';
import { AppConfig } from './config/app-config.service.js';

export interface ConfigureAppOptions {
  swagger?: boolean;
}

/**
 * Applies the same HTTP configuration in main.ts and in e2e tests, so tests
 * exercise the real middleware, prefix, versioning and validation stack.
 */
export function configureApp(app: NestExpressApplication, options: ConfigureAppOptions = {}): void {
  const config = app.get(AppConfig);

  // Rate limiting and session metadata use req.ip. It must only honour
  // X-Forwarded-For when the app is actually behind a trusted proxy.
  app.set('trust proxy', config.trustProxy ? 1 : false);

  app.use(requestIdMiddleware);
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:'],
          fontSrc: ["'self'", 'data:'],
          connectSrc: ["'self'"],
          objectSrc: ["'none'"],
          frameAncestors: ["'none'"],
          upgradeInsecureRequests: null,
        },
      },
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );

  app.enableCors({
    origin: config.corsOrigins.includes('*') ? true : config.corsOrigins,
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 86_400,
  });

  app.setGlobalPrefix('api');
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  if (options.swagger && config.swaggerEnabled) {
    setupSwagger(app, config);
  }
}

function setupSwagger(app: NestExpressApplication, config: AppConfig): void {
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Auth API')
    .setDescription(
      'JWT authentication on NestJS + Prisma + PostgreSQL. Users are seeded; there are no user CRUD endpoints.',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);

  SwaggerModule.setup('docs', app, document, {
    swaggerOptions: { persistAuthorization: true },
    customSiteTitle: 'Auth API',
  });

  new Logger('Swagger').log(`Swagger UI: http://localhost:${config.port}/docs`);
}
