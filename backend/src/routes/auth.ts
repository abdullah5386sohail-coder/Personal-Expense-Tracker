import { Router } from 'express';
import type { Session, User } from '@supabase/supabase-js';
import { ApiError, fromAuthError } from '../lib/errors.js';
import { loginSchema, refreshSchema, registerSchema } from '../lib/schemas.js';
import type { SupabaseFactory } from '../lib/supabase.js';
import { getAuth, requireAuth } from '../middleware/auth.js';

const toUser = (user: User) => ({ id: user.id, email: user.email });

const toSession = (session: Session) => ({
  accessToken: session.access_token,
  refreshToken: session.refresh_token,
  tokenType: 'bearer',
  expiresAt: session.expires_at,
});

export function authRoutes(supabase: SupabaseFactory) {
  const router = Router();

  router.post('/register', async (req, res) => {
    const credentials = registerSchema.parse(req.body);
    const { data, error } = await supabase().auth.signUp(credentials);
    if (error) throw fromAuthError(error, new ApiError(400, 'REGISTRATION_FAILED', 'Registration failed.'));

    // With email confirmation on there is no session yet, and Supabase answers the
    // same way for registered emails. The placeholder user is therefore not returned.
    if (!data.session || !data.user) {
      res.status(201).json({ data: { user: null, session: null, emailConfirmationRequired: true } });
      return;
    }
    res.status(201).json({
      data: { user: toUser(data.user), session: toSession(data.session), emailConfirmationRequired: false },
    });
  });

  router.post('/login', async (req, res) => {
    const credentials = loginSchema.parse(req.body);
    const { data, error } = await supabase().auth.signInWithPassword(credentials);
    if (error) throw fromAuthError(error, new ApiError(401, 'INVALID_CREDENTIALS', 'Incorrect email or password.'));
    res.json({ data: { user: toUser(data.user), session: toSession(data.session) } });
  });

  router.post('/refresh', async (req, res) => {
    const { refreshToken } = refreshSchema.parse(req.body);
    const invalid = new ApiError(401, 'INVALID_REFRESH_TOKEN', 'Your session has ended. Please log in again.');
    const { data, error } = await supabase().auth.refreshSession({ refresh_token: refreshToken });
    if (error) throw fromAuthError(error, invalid);
    if (!data.session || !data.user) throw invalid;
    res.json({ data: { user: toUser(data.user), session: toSession(data.session) } });
  });

  router.post('/logout', requireAuth(supabase), async (_req, res) => {
    const { db, accessToken } = getAuth(res);
    // Despite its namespace this call is authorised by the user's own token.
    // "local" ends this session only; other devices stay signed in.
    const { error } = await db.auth.admin.signOut(accessToken, 'local');
    if (error) throw fromAuthError(error, new ApiError(500, 'LOGOUT_FAILED', 'Logout failed.'));
    res.status(204).end();
  });

  router.get('/me', requireAuth(supabase), (_req, res) => {
    res.json({ data: { user: toUser(getAuth(res).user) } });
  });

  return router;
}
