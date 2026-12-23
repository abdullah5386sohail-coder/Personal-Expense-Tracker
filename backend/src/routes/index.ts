import { Router } from 'express';
import type { SupabaseFactory } from '../config/supabase.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { apiRateLimit } from '../middleware/rate-limit.middleware.js';
import { sendSuccess } from '../utils/response.js';
import { authRoutes } from './auth.routes.js';
import { dashboardRoutes } from './dashboard.routes.js';
import { transactionRoutes } from './transaction.routes.js';

export function apiRoutes(supabase: SupabaseFactory) {
  const router = Router();

  router.get('/health', (_req, res) => sendSuccess(res, 'API is running', { status: 'ok' }));

  router.use(apiRateLimit());
  router.use('/auth', authRoutes(supabase));
  // The same records under both names.
  router.use(['/transactions', '/expenses'], requireAuth(supabase), transactionRoutes());
  router.use('/dashboard', requireAuth(supabase), dashboardRoutes());

  return router;
}
