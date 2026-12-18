import type { Request, Response } from 'express';
import { getDatabaseStatus } from '../config/db.js';

export function getHealth(_req: Request, res: Response): void {
  const database = getDatabaseStatus();
  const isHealthy = database === 'connected';

  res.status(isHealthy ? 200 : 503).json({
    success: isHealthy,
    message: isHealthy ? 'FitCart API is running' : 'FitCart API database unavailable',
    database,
  });
}
