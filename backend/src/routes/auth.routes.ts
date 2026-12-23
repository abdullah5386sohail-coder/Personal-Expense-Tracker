import { Router } from 'express';
import type { SupabaseFactory } from '../config/supabase.js';
import * as controller from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { authRateLimit } from '../middleware/rate-limit.middleware.js';

export function authRoutes(supabase: SupabaseFactory) {
  const router = Router();
  const credentialLimit = authRateLimit(); // shared by register and login

  router.post('/register', credentialLimit, controller.register(supabase));
  router.post('/login', credentialLimit, controller.login(supabase));
  router.post('/refresh', controller.refresh(supabase));
  router.post('/logout', requireAuth(supabase), controller.logout);
  router.get('/me', requireAuth(supabase), controller.me);

  return router;
}
