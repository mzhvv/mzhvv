import { z } from 'zod';

const postgresUrl = z
  .string()
  .min(1, 'must not be empty')
  .refine(
    (value) => value.startsWith('postgres://') || value.startsWith('postgresql://'),
    'must be a postgres:// or postgresql:// connection string',
  );

const booleanString = z
  .enum(['true', 'false', '1', '0'])
  .transform((value) => value === 'true' || value === '1');

export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65_535).default(3001),

  DATABASE_URL: postgresUrl,
  // Only the Prisma CLI (migrate/seed/studio) needs the direct connection.
  DIRECT_URL: postgresUrl.optional(),

  JWT_ACCESS_SECRET: z.string().min(32, 'must be at least 32 characters'),
  JWT_REFRESH_SECRET: z.string().min(32, 'must be at least 32 characters'),
  JWT_ACCESS_TTL_SECONDS: z.coerce.number().int().positive().default(900),
  JWT_REFRESH_TTL_SECONDS: z.coerce.number().int().positive().default(604_800),
  JWT_ISSUER: z.string().min(1).default('auth-nest'),
  JWT_AUDIENCE: z.string().min(1).default('auth-nest-api'),

  BCRYPT_ROUNDS: z.coerce.number().int().min(10).max(15).default(12),
  CORS_ORIGINS: z
    .string()
    .default(
      'http://localhost:3000,http://localhost:5173,http://localhost:5174,http://localhost:4173',
    ),
  TRUST_PROXY: booleanString.default(false),
  SWAGGER_ENABLED: booleanString.default(false),
});

export type Env = z.infer<typeof envSchema>;

/**
 * Called by ConfigModule.forRoot({ validate }). Zod strips unknown keys
 * and coerces the numeric/boolean values, so AppConfig can rely on types.
 */
export function validateEnv(config: Record<string, unknown>): Env {
  const parsed = envSchema.safeParse(config);

  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `  ${issue.path.join('.') || '(root)'}: ${issue.message}`)
      .join('\n');

    throw new Error(`Invalid environment variables:\n${details}`);
  }

  return parsed.data;
}
