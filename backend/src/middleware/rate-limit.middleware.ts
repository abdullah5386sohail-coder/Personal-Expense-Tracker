import { rateLimit } from 'express-rate-limit';
import { ApiError } from '../utils/errors.js';

/**
 * Per-IP limit. Counters live in memory, so on Vercel each function instance
 * counts separately: this slows abuse down but is not a global limit. Supabase
 * Auth applies its own limits, and Vercel Firewall can add a global one.
 */
const perIp = (limit: number) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler: (_req, _res, next) => next(new ApiError(429, 'Too many requests. Please try again later.')),
  });

export const AUTH_LIMIT = 20;

export const authRateLimit = () => perIp(AUTH_LIMIT);
export const apiRateLimit = () => perIp(600);
