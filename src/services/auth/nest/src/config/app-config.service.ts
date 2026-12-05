import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import type { Env } from './env.js';

/**
 * Typed access to the validated environment. ConfigModule has already run
 * validateEnv(), so every getter is guaranteed to return a value.
 */
@Injectable()
export class AppConfig {
  constructor(private readonly config: ConfigService<Env, true>) {}

  private get<K extends keyof Env>(key: K): Env[K] {
    return this.config.get(key, { infer: true });
  }

  get nodeEnv(): Env['NODE_ENV'] {
    return this.get('NODE_ENV');
  }

  get isProduction(): boolean {
    return this.nodeEnv === 'production';
  }

  get port(): number {
    return this.get('PORT');
  }

  get databaseUrl(): string {
    return this.get('DATABASE_URL');
  }

  get accessSecret(): string {
    return this.get('JWT_ACCESS_SECRET');
  }

  get refreshSecret(): string {
    return this.get('JWT_REFRESH_SECRET');
  }

  get accessTtlSeconds(): number {
    return this.get('JWT_ACCESS_TTL_SECONDS');
  }

  get refreshTtlSeconds(): number {
    return this.get('JWT_REFRESH_TTL_SECONDS');
  }

  get bcryptRounds(): number {
    return this.get('BCRYPT_ROUNDS');
  }

  get jwtIssuer(): string {
    return this.get('JWT_ISSUER');
  }

  get jwtAudience(): string {
    return this.get('JWT_AUDIENCE');
  }

  get corsOrigins(): string[] {
    return this.get('CORS_ORIGINS')
      .split(',')
      .map((origin) => origin.trim())
      .filter((origin) => origin.length > 0);
  }

  get trustProxy(): boolean {
    return this.get('TRUST_PROXY');
  }

  get swaggerEnabled(): boolean {
    return this.get('SWAGGER_ENABLED');
  }
}
