import type { AuthError, PostgrestError } from '@supabase/supabase-js';

export interface FieldError {
  field: string;
  message: string;
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly errors: FieldError[] = [],
  ) {
    super(message);
  }
}

export const unauthorized = (message = 'Invalid or expired access token') => new ApiError(401, message);

const unavailable = () => new ApiError(503, 'The service is temporarily unavailable. Please try again.');

const EMAIL_TAKEN: [number, string] = [409, 'An account with this email already exists'];
const BAD_EMAIL: [number, string] = [422, 'This email address cannot be used'];
const SESSION_ENDED: [number, string] = [401, 'Your session has ended. Please log in again.'];

const AUTH_ERRORS: Record<string, [status: number, message: string]> = {
  user_already_exists: EMAIL_TAKEN,
  email_exists: EMAIL_TAKEN,
  invalid_credentials: [401, 'Incorrect email or password'],
  email_not_confirmed: [403, 'Confirm your email address before logging in'],
  user_banned: [403, 'This account is disabled'],
  weak_password: [422, 'Choose a stronger password'],
  email_address_invalid: BAD_EMAIL,
  email_address_not_authorized: BAD_EMAIL,
  signup_disabled: [403, 'Registration is currently disabled'],
  refresh_token_not_found: SESSION_ENDED,
  refresh_token_already_used: SESSION_ENDED,
  session_not_found: SESSION_ENDED,
  session_expired: SESSION_ENDED,
};

/** Translates a Supabase Auth error; `fallback` covers unrecognised client errors. */
export function fromAuthError(error: AuthError, fallback: ApiError): ApiError {
  // Status 0 or undefined means Supabase was never reached.
  if (error.name === 'AuthRetryableFetchError' || (error.status ?? 0) >= 500) return unavailable();
  if (error.status === 429) return new ApiError(429, 'Too many attempts. Please try again later.');
  const known = error.code ? AUTH_ERRORS[error.code] : undefined;
  return known ? new ApiError(...known) : fallback;
}

/** Translates a database error without exposing its internals to the client. */
export function fromDatabaseError(error: PostgrestError, status: number): ApiError {
  if (status === 401) return unauthorized();
  // 22xxx: invalid value, 23514: check constraint, 23502: not null.
  if (/^(22|23514|23502)/.test(error.code ?? '')) return new ApiError(422, 'Invalid transaction data');
  console.error('Database error', { status, code: error.code, message: error.message });
  return status === 0 || status >= 500 ? unavailable() : new ApiError(500, 'Something went wrong');
}
