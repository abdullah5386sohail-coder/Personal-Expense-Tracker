import { Router } from 'express';
import type { SupabaseFactory } from '../config/supabase.js';
import * as controller from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { authRateLimit } from '../middleware/rate-limit.middleware.js';
import { tryCatch } from '../utils/try-catch.js';

export function authRoutes(supabase: SupabaseFactory) {
  const router = Router();
  const credentialLimit = authRateLimit(); // shared by register and login

  router.post('/register', credentialLimit, tryCatch(controller.register(supabase)));
  router.post('/login', credentialLimit, tryCatch(controller.login(supabase)));
  router.post('/refresh', tryCatch(controller.refresh(supabase)));
  router.post('/logout', requireAuth(supabase), tryCatch(controller.logout));
  router.get('/me', requireAuth(supabase), tryCatch(controller.me));

  return router;
}
