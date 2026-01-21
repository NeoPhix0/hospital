import { plainToClass } from 'class-transformer';
import { validate, ValidationError } from 'class-validator';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export const validateDTO = async (dtoClass: any, plainObject: any): Promise<ValidationResult> => {
  const object = plainToClass(dtoClass, plainObject);
  const errors = await validate(object);

  if (errors.length > 0) {
    const errorMessages = errors.map(error => {
      const constraints = error.constraints || {};
      return Object.values(constraints).join(', ');
    });

    return {
      isValid: false,
      errors: errorMessages,
    };
  }

  return {
    isValid: true,
    errors: [],
  };
};

export const getValidationError = (errors: string[]): string => {
  return errors.join('; ');
};
