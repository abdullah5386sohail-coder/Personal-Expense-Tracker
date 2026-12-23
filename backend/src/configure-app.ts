import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import type { Config } from './config.js';
import { ApiError } from './lib/errors.js';
import { createSupabaseFactory } from './lib/supabase.js';
import { requireAuth } from './middleware/auth.js';
import { errorHandler } from './middleware/error-handler.js';
import { authRoutes } from './routes/auth.js';
import { dashboardRoutes } from './routes/dashboard.js';
import { transactionRoutes } from './routes/transactions.js';

/** `fetchImpl` lets the tests replace the network. */
export function configureApp(app: Express, config: Config, fetchImpl?: typeof fetch): Express {
  const supabase = createSupabaseFactory(config, fetchImpl);

  app.use(helmet());
  app.use(cors({ origin: config.corsOrigins, maxAge: 600 }));
  app.use((_req, res, next) => {
    res.set('Cache-Control', 'no-store'); // responses hold tokens and private data
    next();
  });
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ data: { status: 'ok' } });
  });
  app.use('/api/auth', authRoutes(supabase));
  app.use('/api/transactions', requireAuth(supabase), transactionRoutes());
  app.use('/api/dashboard', requireAuth(supabase), dashboardRoutes());

  app.use(() => {
    throw new ApiError(404, 'NOT_FOUND', 'This endpoint does not exist.');
  });
  app.use(errorHandler);
  return app;
}
