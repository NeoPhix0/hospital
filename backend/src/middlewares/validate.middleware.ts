import { Response, NextFunction } from 'express';
import { validateDTO, getValidationError } from '../utils/validator';
import { AuthRequest } from './authenticateToken';

export const validate = (dtoClass: any) => {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const result = await validateDTO(dtoClass, req.body);

      if (!result.isValid) {
        return res.status(400).json({
          message: 'Validation failed',
          errors: result.errors,
        });
      }

      next();
    } catch (error) {
      console.error('Validation error:', error);
      return res.status(500).json({ message: 'Validation error occurred' });
    }
  };
};
