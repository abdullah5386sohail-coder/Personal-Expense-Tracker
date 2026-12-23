import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { ApiError } from '../lib/errors.js';

function toApiError(err: unknown): ApiError {
  if (err instanceof ApiError) return err;
  if (err instanceof ZodError) {
    return new ApiError(
      400,
      'VALIDATION_ERROR',
      'The request is invalid.',
      err.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message })),
    );
  }
  // Errors raised by express.json() and URL decoding.
  const { status, type } = (err ?? {}) as { status?: number; type?: string };
  if (type === 'entity.too.large') return new ApiError(413, 'PAYLOAD_TOO_LARGE', 'The request body is too large.');
  if (type === 'entity.parse.failed') return new ApiError(400, 'INVALID_JSON', 'The request body is not valid JSON.');
  if (status && status >= 400 && status < 500) return new ApiError(status, 'BAD_REQUEST', 'The request is invalid.');

  // Request bodies are never logged: they can contain passwords.
  console.error('Unhandled error', err);
  return new ApiError(500, 'INTERNAL_ERROR', 'Something went wrong.');
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) return next(err);
  const { status, code, message, details } = toApiError(err);
  res.status(status).json({ error: { code, message, details } });
};
