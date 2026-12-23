import type { Response } from 'express';

export function sendSuccess(
  res: Response,
  message: string,
  data: unknown,
  { status = 200, ...extra }: { status?: number; pagination?: object } = {},
) {
  res.status(status).json({ success: true, message, data, ...extra });
}
