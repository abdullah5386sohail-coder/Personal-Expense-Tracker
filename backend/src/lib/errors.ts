import type { AuthError, PostgrestError } from '@supabase/supabase-js';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
  }
}

export const unauthorized = (message = 'Invalid or expired access token.') =>
  new ApiError(401, 'UNAUTHORIZED', message);

const unavailable = () =>
  new ApiError(503, 'SERVICE_UNAVAILABLE', 'The service is temporarily unavailable. Please try again.');

const AUTH_ERRORS: Record<string, [status: number, code: string, message: string]> = {
  user_already_exists: [409, 'EMAIL_ALREADY_REGISTERED', 'An account with this email already exists.'],
  email_exists: [409, 'EMAIL_ALREADY_REGISTERED', 'An account with this email already exists.'],
  invalid_credentials: [401, 'INVALID_CREDENTIALS', 'Incorrect email or password.'],
  email_not_confirmed: [403, 'EMAIL_NOT_CONFIRMED', 'Confirm your email address before logging in.'],
  user_banned: [403, 'ACCOUNT_DISABLED', 'This account is disabled.'],
  weak_password: [400, 'WEAK_PASSWORD', 'Choose a stronger password.'],
  email_address_invalid: [400, 'INVALID_EMAIL', 'This email address cannot be used.'],
  email_address_not_authorized: [400, 'INVALID_EMAIL', 'This email address cannot be used.'],
  signup_disabled: [403, 'SIGNUP_DISABLED', 'Registration is currently disabled.'],
  refresh_token_not_found: [401, 'INVALID_REFRESH_TOKEN', 'Your session has ended. Please log in again.'],
  refresh_token_already_used: [401, 'INVALID_REFRESH_TOKEN', 'Your session has ended. Please log in again.'],
  session_not_found: [401, 'SESSION_ENDED', 'Your session has ended. Please log in again.'],
  session_expired: [401, 'SESSION_ENDED', 'Your session has ended. Please log in again.'],
};

/** Translates a Supabase Auth error; `fallback` covers unrecognised client errors. */
export function fromAuthError(error: AuthError, fallback: ApiError): ApiError {
  // Status 0 or undefined means Supabase was never reached.
  if (error.name === 'AuthRetryableFetchError' || (error.status ?? 0) >= 500) return unavailable();
  if (error.status === 429) {
    return new ApiError(429, 'RATE_LIMITED', 'Too many attempts. Please try again later.');
  }
  const known = error.code ? AUTH_ERRORS[error.code] : undefined;
  return known ? new ApiError(...known) : fallback;
}

/** Translates a database error without exposing its internals to the client. */
export function fromDatabaseError(error: PostgrestError, status: number): ApiError {
  if (status === 401) return unauthorized();
  // 22xxx: invalid value, 23514: check constraint, 23502: not null.
  if (/^(22|23514|23502)/.test(error.code ?? '')) {
    return new ApiError(400, 'VALIDATION_ERROR', 'The transaction data is invalid.');
  }
  console.error('Database error', { status, code: error.code, message: error.message });
  return status === 0 || status >= 500 ? unavailable() : new ApiError(500, 'INTERNAL_ERROR', 'Something went wrong.');
}
