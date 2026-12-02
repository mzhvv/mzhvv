import 'dotenv/config';

import { defineConfig, env } from 'prisma/config';

/**
 * Prisma CLI configuration (Prisma ORM 7).
 *
 * Migrations and `prisma db seed` use the direct (non-pooled) connection:
 * DDL and the shadow database do not work reliably through PgBouncer.
 * The application itself connects through DATABASE_URL (pooled).
 */
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    url: env('DIRECT_URL'),
  },
});
