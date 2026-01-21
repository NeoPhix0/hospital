import { Response, NextFunction } from 'express';
import { AuthRequest } from './authenticateToken';
import logger from '../config/logger';

export const requestLogger = (req: AuthRequest, res: Response, next: NextFunction) => {
  const start = Date.now();

  // Logger la requête
  logger.info({
    message: 'Incoming request',
    method: req.method,
    path: req.path,
    userId: req.user?.userId,
    ip: req.ip,
  });

  // Logger la réponse quand elle est envoyée
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info({
      message: 'Request completed',
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      userId: req.user?.userId,
    });
  });

  next();
};
