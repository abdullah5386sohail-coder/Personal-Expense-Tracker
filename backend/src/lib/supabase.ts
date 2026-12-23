import { createClient } from '@supabase/supabase-js';
import type { Config } from '../config.js';

export type SupabaseFactory = ReturnType<typeof createSupabaseFactory>;

/**
 * Clients are created per request and never shared: a sign-in stores the session
 * on the client instance, so a shared one could leak a session between users.
 */
export function createSupabaseFactory(config: Config, fetchImpl?: typeof fetch) {
  return (accessToken?: string) =>
    createClient(config.supabaseUrl, config.supabaseKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: {
        // With the user's token, Postgres runs as that user and RLS applies.
        headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
        ...(fetchImpl ? { fetch: fetchImpl } : {}),
      },
    });
}
