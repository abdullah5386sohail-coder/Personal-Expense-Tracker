import type { RequestHandler } from 'express';
import { getAuth } from '../middleware/auth.middleware.js';
import { getSummary } from '../services/dashboard.service.js';
import { sendSuccess } from '../utils/response.js';

export const summary: RequestHandler = async (_req, res) => {
  sendSuccess(res, 'Summary retrieved successfully', await getSummary(getAuth(res)));
};
