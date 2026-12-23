import { Router } from 'express';
import { summary } from '../controllers/dashboard.controller.js';

export function dashboardRoutes() {
  const router = Router();
  router.get('/summary', summary);
  return router;
}
