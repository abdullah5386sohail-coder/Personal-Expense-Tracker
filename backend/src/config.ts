import { z } from 'zod';

const envSchema = z.object({
  SUPABASE_URL: z.url(),
  SUPABASE_PUBLISHABLE_KEY: z
    .string()
    .min(1)
    .refine((key) => !key.startsWith('sb_secret_'), 'must be the publishable key, not a secret key'),
  CORS_ORIGINS: z.string().default(''),
});

export interface Config {
  supabaseUrl: string;
  supabaseKey: string;
  corsOrigins: string[];
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const parsed = envSchema.safeParse(env);
  if (!parsed.success) {
    const problems = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new Error(`Invalid environment configuration. ${problems}`);
  }
  return {
    supabaseUrl: parsed.data.SUPABASE_URL,
    supabaseKey: parsed.data.SUPABASE_PUBLISHABLE_KEY,
    corsOrigins: parsed.data.CORS_ORIGINS.split(',')
      .map((origin) => origin.trim().replace(/\/$/, ''))
      .filter(Boolean),
  };
}
