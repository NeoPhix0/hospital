import { Response, NextFunction } from 'express';
import { AppError, InternalServerError } from '../exceptions/AppError';
import { AuthRequest } from './authenticateToken';
import logger from '../config/logger';

export const errorHandler = (
  err: any,
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  // Log l'erreur
  logger.error({
    message: err.message,
    statusCode: err.statusCode || 500,
    path: req.path,
    method: req.method,
    userId: req.user?.userId,
    stack: err.stack,
    isOperational: err.isOperational,
  });

  // Si c'est une erreur opérationnelle qu'on connaît
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      status: 'error',
      statusCode: err.statusCode,
      message: err.message,
      errors: (err as any).errors,
      timestamp: new Date().toISOString(),
    });
  }

  // Erreur inconnue
  const internalError = new InternalServerError('Something went wrong on our end');

  return res.status(internalError.statusCode).json({
    status: 'error',
    statusCode: internalError.statusCode,
    message: internalError.message,
    timestamp: new Date().toISOString(),
  });
};

// Wrapper pour capturer les erreurs dans les contrôleurs async
export const asyncHandler = (fn: Function) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
