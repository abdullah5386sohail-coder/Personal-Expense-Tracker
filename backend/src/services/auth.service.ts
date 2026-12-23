import type { Session, User } from '@supabase/supabase-js';
import type { SupabaseFactory } from '../config/supabase.js';
import type { AuthContext } from '../middleware/auth.middleware.js';
import { ApiError, fromAuthError, unauthorized } from '../utils/errors.js';
import type { Credentials } from '../validators/auth.validator.js';

export const toUser = (user: User) => ({ id: user.id, email: user.email });

const toSession = (session: Session) => ({
  accessToken: session.access_token,
  refreshToken: session.refresh_token,
  tokenType: 'bearer',
  expiresAt: session.expires_at,
});

export async function register(supabase: SupabaseFactory, credentials: Credentials) {
  const { data, error } = await supabase().auth.signUp(credentials);
  if (error) throw fromAuthError(error, new ApiError(400, 'Registration failed'));

  // With email confirmation on there is no session yet, and Supabase answers the
  // same way for registered emails. The placeholder user is therefore not returned.
  if (!data.session || !data.user) return { user: null, session: null, emailConfirmationRequired: true };
  return { user: toUser(data.user), session: toSession(data.session), emailConfirmationRequired: false };
}

export async function login(supabase: SupabaseFactory, credentials: Credentials) {
  const { data, error } = await supabase().auth.signInWithPassword(credentials);
  if (error) throw fromAuthError(error, unauthorized('Incorrect email or password'));
  return { user: toUser(data.user), session: toSession(data.session) };
}

export async function refresh(supabase: SupabaseFactory, refreshToken: string) {
  const invalid = unauthorized('Your session has ended. Please log in again.');
  const { data, error } = await supabase().auth.refreshSession({ refresh_token: refreshToken });
  if (error) throw fromAuthError(error, invalid);
  if (!data.session || !data.user) throw invalid;
  return { user: toUser(data.user), session: toSession(data.session) };
}

export async function logout({ db, accessToken }: AuthContext) {
  // Despite its namespace this call is authorised by the user's own token.
  // "local" ends this session only; other devices stay signed in.
  const { error } = await db.auth.admin.signOut(accessToken, 'local');
  if (error) throw fromAuthError(error, new ApiError(500, 'Logout failed'));
}
