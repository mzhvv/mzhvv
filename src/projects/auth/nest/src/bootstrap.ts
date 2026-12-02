import { Logger, ValidationPipe, VersioningType } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule, type OpenAPIObject } from '@nestjs/swagger';
import helmet from 'helmet';

import { requestIdMiddleware } from './common/middleware/request-id.middleware.js';
import { ErrorResponseDto } from './common/dto/error-response.dto.js';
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

/**
 * Builds the OpenAPI document without starting the HTTP server. Reused by the
 * /docs UI and by scripts/export-openapi.mjs, so both always match.
 */
export function createOpenApiDocument(app: NestExpressApplication): OpenAPIObject {
  const config = app.get(AppConfig);

  return SwaggerModule.createDocument(app, buildSwaggerConfig(config));
}

function setupSwagger(app: NestExpressApplication, config: AppConfig): void {
  const document = createOpenApiDocument(app);

  SwaggerModule.setup('docs', app, document, {
    customSiteTitle: 'Auth API — Swagger',
    swaggerOptions: {
      persistAuthorization: true,
      displayRequestDuration: true,
      filter: true,
      tryItOutEnabled: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
      docExpansion: 'list',
      defaultModelsExpandDepth: 2,
    },
  });

  new Logger('Swagger').log(`Swagger UI: http://localhost:${config.port}/docs`);
}

function buildSwaggerConfig(config: AppConfig): Omit<OpenAPIObject, 'paths'> {
  return new DocumentBuilder()
    .setTitle('Auth API')
    .setDescription(
      [
        'JWT authentication service on NestJS 12, Prisma ORM 7 and PostgreSQL.',
        '',
        '- Users are seeded (`admin`, `user1`, `user2`, `user3`); user CRUD is intentionally absent.',
        '- Access token lives 15 minutes. Refresh token lives 7 days and is rotated on every use.',
        '- Every protected route validates the session and the user in PostgreSQL, so logout and refresh rotation take effect immediately.',
        '',
        'Use **Authorize** with the `accessToken` returned by `POST /api/v1/auth/login`.',
      ].join('\n'),
    )
    .setVersion('1.0')
    .addServer(`http://localhost:${config.port}`, 'Local development')
    .addTag('auth', 'Login, refresh, logout and the current profile')
    .addTag('users', 'Read-only access to seeded accounts (ADMIN only)')
    .addTag('system', 'Health and readiness')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Paste the accessToken from /api/v1/auth/login',
      },
      'access-token',
    )
    .addGlobalParameters({
      name: 'X-Request-Id',
      in: 'header',
      required: false,
      description: 'Optional correlation id (max 128 chars). Echoed in the response and logs.',
      schema: {
        type: 'string',
        maxLength: 128,
        example: '2df8aeaa-b1c8-4478-808c-8cd76701bc2f',
      },
    })
    .addGlobalResponse({
      status: 500,
      description: 'Unexpected server error',
      type: ErrorResponseDto,
    })
    .build();
}
