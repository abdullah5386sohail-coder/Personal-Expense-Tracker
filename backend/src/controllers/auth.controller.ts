import type { RequestHandler } from 'express';
import type { SupabaseFactory } from '../config/supabase.js';
import { getAuth } from '../middleware/auth.middleware.js';
import * as authService from '../services/auth.service.js';
import { sendSuccess } from '../utils/response.js';
import { loginSchema, refreshSchema, registerSchema } from '../validators/auth.validator.js';

export const register =
  (supabase: SupabaseFactory): RequestHandler =>
  async (req, res) => {
    const result = await authService.register(supabase, registerSchema.parse(req.body ?? {}));
    const message = result.emailConfirmationRequired
      ? 'Check your email to confirm your account'
      : 'User registered successfully';
    sendSuccess(res, message, result, { status: 201 });
  };

export const login =
  (supabase: SupabaseFactory): RequestHandler =>
  async (req, res) => {
    sendSuccess(res, 'Logged in successfully', await authService.login(supabase, loginSchema.parse(req.body ?? {})));
  };

export const refresh =
  (supabase: SupabaseFactory): RequestHandler =>
  async (req, res) => {
    const { refreshToken } = refreshSchema.parse(req.body ?? {});
    sendSuccess(res, 'Session refreshed successfully', await authService.refresh(supabase, refreshToken));
  };

export const logout: RequestHandler = async (_req, res) => {
  await authService.logout(getAuth(res));
  sendSuccess(res, 'Logged out successfully', null);
};

export const me: RequestHandler = (_req, res) => {
  sendSuccess(res, 'User retrieved successfully', { user: authService.toUser(getAuth(res).user) });
};
