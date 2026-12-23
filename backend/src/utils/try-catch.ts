import type { RequestHandler } from 'express';

/** Runs a handler in try/catch and passes any error to the central error handler. */
export const tryCatch =
  <P>(handler: RequestHandler<P>): RequestHandler<P> =>
  async (req, res, next) => {
    try {
      await handler(req, res, next);
    } catch (error) {
      next(error);
    }
  };
