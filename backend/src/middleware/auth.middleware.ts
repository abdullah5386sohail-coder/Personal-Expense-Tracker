import type { RequestHandler, Response } from 'express';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import type { SupabaseFactory } from '../config/supabase.js';
import { fromAuthError, unauthorized } from '../utils/errors.js';
import { tryCatch } from '../utils/try-catch.js';

export interface AuthContext {
  user: User;
  accessToken: string;
  /** Supabase client acting as this user, so RLS applies. */
  db: SupabaseClient;
}

export const getAuth = (res: Response) => res.locals.auth as AuthContext;

/**
 * Verifies the bearer token with Supabase Auth on every request, so tokens of
 * logged-out sessions and deleted users are rejected before they expire.
 */
export function requireAuth(supabase: SupabaseFactory): RequestHandler {
  return tryCatch(async (req, res, next) => {
    const accessToken = /^Bearer ([^\s]+)$/i.exec(req.headers.authorization ?? '')?.[1];
    if (!accessToken) throw unauthorized('A bearer access token is required');

    const db = supabase(accessToken);
    const { data, error } = await db.auth.getUser(accessToken);
    if (error) throw fromAuthError(error, unauthorized());

    res.locals.auth = { user: data.user, accessToken, db } satisfies AuthContext;
    next();
  });
}
