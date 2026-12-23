import { z } from 'zod';

/** True for Supabase keys that bypass Row Level Security. */
function isPrivilegedKey(key: string): boolean {
  if (key.startsWith('sb_secret_')) return true;
  try {
    const payload = JSON.parse(Buffer.from(key.split('.')[1] ?? '', 'base64url').toString());
    return payload.role === 'service_role';
  } catch {
    return false; // not a JWT-style key
  }
}

const envSchema = z.object({
  SUPABASE_URL: z.url(),
  SUPABASE_ANON_KEY: z
    .string()
    .min(1)
    .refine((key) => !isPrivilegedKey(key), 'must be the anon/publishable key, not a secret or service_role key'),
  FRONTEND_URL: z.string().default(''),
  VERCEL: z.string().optional(), // set by Vercel itself
});

export interface Config {
  supabaseUrl: string;
  supabaseKey: string;
  corsOrigins: string[];
  onVercel: boolean;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const parsed = envSchema.safeParse(env);
  if (!parsed.success) {
    const problems = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new Error(`Invalid environment configuration. ${problems}`);
  }
  return {
    supabaseUrl: parsed.data.SUPABASE_URL,
    supabaseKey: parsed.data.SUPABASE_ANON_KEY,
    corsOrigins: parsed.data.FRONTEND_URL.split(',')
      .map((origin) => origin.trim().replace(/\/$/, ''))
      .filter(Boolean),
    onVercel: Boolean(parsed.data.VERCEL),
  };
}
