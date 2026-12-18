import dotenv from 'dotenv';
import path from 'node:path';
import { z } from 'zod';

dotenv.config({
  path: path.resolve(process.cwd(), '.env'),
  quiet: true,
});

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  MONGODB_URI: z
    .string()
    .trim()
    .min(1, 'MONGODB_URI is required')
    .refine(
      (val) => val.startsWith('mongodb://') || val.startsWith('mongodb+srv://'),
      'MONGODB_URI must be a valid MongoDB connection URI',
    ),
  CLIENT_URL: z
    .string()
    .trim()
    .url('CLIENT_URL must be a valid origin URL')
    .default('http://localhost:5173'),
});

export type EnvConfig = z.infer<typeof envSchema>;

export function loadEnv(overrides: Record<string, string | undefined> = {}): EnvConfig {
  const merged = {
    PORT: overrides.PORT ?? process.env.PORT,
    NODE_ENV: overrides.NODE_ENV ?? process.env.NODE_ENV,
    MONGODB_URI: overrides.MONGODB_URI ?? process.env.MONGODB_URI,
    CLIENT_URL: overrides.CLIENT_URL ?? process.env.CLIENT_URL,
  };

  const parsed = envSchema.safeParse(merged);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${issues}`);
  }

  return parsed.data;
}
