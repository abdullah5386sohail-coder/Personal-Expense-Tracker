import { Router } from 'express';
import { summary } from '../controllers/dashboard.controller.js';
import { tryCatch } from '../utils/try-catch.js';

export function dashboardRoutes() {
  const router = Router();
  router.get('/summary', tryCatch(summary));
  return router;
}
