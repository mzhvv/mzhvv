import { Injectable, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';

import { AppConfig } from '../config/app-config.service.js';
import { PrismaClient } from '../generated/prisma/client.js';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  constructor(config: AppConfig) {
    super({
      // DATABASE_URL is the pooled Neon endpoint (PgBouncer), suitable for a
      // long-running API process. Migrations use DIRECT_URL via prisma.config.ts.
      adapter: new PrismaPg({ connectionString: config.databaseUrl, max: 10 }),
      log: config.isProduction ? ['error', 'warn'] : ['error', 'warn', 'info'],
    });
  }

  async onModuleInit(): Promise<void> {
    await this.$connect();
    this.logger.log('Connected to PostgreSQL');
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
