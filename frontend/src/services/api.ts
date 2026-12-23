import { config } from '../utils/config';
import { clearSession, supabase } from './supabase';

export class ApiError extends Error {}

const UNREACHABLE = "We couldn't reach the server. Check your connection and try again.";
const SESSION_ENDED = 'Your session has ended. Please log in again.';

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  /** Send the user's access token. On by default. */
  auth?: boolean;
  signal?: AbortSignal;
}

/** Calls the backend and returns the `data` part of its response. */
export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, auth = true, signal } = options;
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth) {
    const { data, error } = await supabase.auth.getSession(); // refreshes an expired token
    if (!data.session) throw new ApiError(error ? UNREACHABLE : SESSION_ENDED);
    headers.Authorization = `Bearer ${data.session.access_token}`;
  }

  let response: Response;
  try {
    response = await fetch(config.apiBaseUrl + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch {
    throw new ApiError(UNREACHABLE);
  }

  const json = await response.json().catch(() => null);
  if (response.ok && json?.success) return json.data as T;

  if (response.status === 401 && auth) {
    await clearSession(); // the protected route then shows the login page
    throw new ApiError(SESSION_ENDED);
  }
  throw new ApiError(json?.message ?? 'Something went wrong. Please try again.');
}

export const errorMessage = (error: unknown) =>
  error instanceof ApiError ? error.message : 'Something went wrong. Please try again.';
