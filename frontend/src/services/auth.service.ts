import { ApiError, request } from './api';
import { clearSession, supabase } from './supabase';

interface Credentials {
  email: string;
  password: string;
}

interface AuthResult {
  session: { accessToken: string; refreshToken: string } | null;
  emailConfirmationRequired?: boolean;
}

async function startSession(session: NonNullable<AuthResult['session']>) {
  const { error } = await supabase.auth.setSession({
    access_token: session.accessToken,
    refresh_token: session.refreshToken,
  });
  if (error) throw new ApiError("We couldn't start your session. Please try again.");
}

export async function login(credentials: Credentials) {
  const { session } = await request<AuthResult>('/api/auth/login', { method: 'POST', body: credentials, auth: false });
  if (session) await startSession(session);
}

/** Returns true if the user must confirm their email before logging in. */
export async function register(credentials: Credentials): Promise<boolean> {
  const { session } = await request<AuthResult>('/api/auth/register', {
    method: 'POST',
    body: credentials,
    auth: false,
  });
  if (session) await startSession(session);
  return !session;
}

export async function logout() {
  try {
    await request('/api/auth/logout', { method: 'POST' });
  } catch {
    // Sign out on this device even if the server could not be told.
  }
  await clearSession();
}
