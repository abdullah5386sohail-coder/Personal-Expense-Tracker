import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { ApiError } from '../utils/errors.js';

function toApiError(err: unknown): ApiError {
  if (err instanceof ApiError) return err;
  if (err instanceof ZodError) {
    const errors = err.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message }));
    return new ApiError(400, errors.map((e) => e.message).join(' '), errors);
  }
  // Errors raised by express.json() and URL decoding.
  const { status, type } = (err ?? {}) as { status?: number; type?: string };
  if (type === 'entity.too.large') return new ApiError(413, 'The request body is too large');
  if (type === 'entity.parse.failed') return new ApiError(400, 'The request body is not valid JSON');
  if (status && status >= 400 && status < 500) return new ApiError(status, 'Invalid request');

  // Request bodies are never logged: they can contain passwords.
  console.error('Unhandled error', err);
  return new ApiError(500, 'Something went wrong. Please try again.');
}

export const notFoundHandler: RequestHandler = () => {
  throw new ApiError(404, 'This endpoint does not exist');
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) return next(err);
  const { status, message, errors } = toApiError(err);
  res.status(status).json({ success: false, message, errors });
};
