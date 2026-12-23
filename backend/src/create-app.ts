import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import type { Config } from './config/env.js';
import { createSupabaseFactory } from './config/supabase.js';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js';
import { apiRoutes } from './routes/index.js';

/** Configures the app. `fetchImpl` lets the tests replace the network. */
export function createApp(app: Express, config: Config, fetchImpl?: typeof fetch): Express {
  const supabase = createSupabaseFactory(config, fetchImpl);

  // Vercel's proxy overwrites X-Forwarded-For, so it can be trusted there and only there.
  if (config.onVercel) app.set('trust proxy', 1);

  app.use(helmet());
  app.use(cors({ origin: config.corsOrigins, maxAge: 600 }));
  app.use((_req, res, next) => {
    res.set('Cache-Control', 'no-store'); // responses hold tokens and private data
    next();
  });
  app.use(express.json({ limit: '32kb' }));

  app.use('/api', apiRoutes(supabase));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
