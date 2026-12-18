import { z } from 'zod';

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  WEB_ORIGIN: z.url().default('http://localhost:5173'),
  DATABASE_URL: z.string().min(1, 'Set DATABASE_URL in api/.env'),
  DOCS_DIR: z.string().default('../docs-source/content'),
  DOCS_BASE_URL: z.url().default('https://docs.example.com'),
  ASK_RATE_LIMIT_PER_MINUTE: z.coerce.number().int().positive().default(10),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  // Add your provider settings here when you choose one (M1).
});

const parsed = EnvSchema.safeParse(process.env);
if (!parsed.success) {
  console.error(
    `Invalid environment:\n${parsed.error.issues.map((i) => `  ${i.path.join('.')}: ${i.message}`).join('\n')}`,
  );
  process.exit(1);
}

export const env = parsed.data;
