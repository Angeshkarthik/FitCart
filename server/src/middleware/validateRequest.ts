import type { NextFunction, Request, Response } from 'express';
import type { ZodType } from 'zod';
import { AppError, type FieldError } from '../utils/AppError.js';

/**
 * Recursively detects MongoDB operator keys ($...) or dotted keys in user input
 * to protect against NoSQL injection payloads.
 */
function hasUnsafeKeys(value: unknown): boolean {
  if (Array.isArray(value)) {
    return value.some(hasUnsafeKeys);
  }
  if (value !== null && typeof value === 'object') {
    for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
      if (key.startsWith('$') || key.includes('.')) {
        return true;
      }
      if (hasUnsafeKeys(nested)) {
        return true;
      }
    }
  }
  return false;
}

interface ValidationSchemas {
  body?: ZodType;
  query?: ZodType;
  params?: ZodType;
}

export function validateRequest(schemas: ValidationSchemas) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (hasUnsafeKeys(req.body) || hasUnsafeKeys(req.query) || hasUnsafeKeys(req.params)) {
      next(new AppError(400, 'Invalid characters or unsafe keys in request'));
      return;
    }

    const errors: FieldError[] = [];

    if (schemas.params) {
      const parsed = schemas.params.safeParse(req.params);
      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          errors.push({
            field: issue.path.join('.') || 'params',
            message: issue.message,
          });
        }
      } else {
        req.params = parsed.data as Request['params'];
      }
    }

    if (schemas.query) {
      const parsed = schemas.query.safeParse(req.query);
      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          errors.push({
            field: issue.path.join('.') || 'query',
            message: issue.message,
          });
        }
      } else {
        res.locals.validatedQuery = parsed.data;
      }
    }

    if (schemas.body) {
      const parsed = schemas.body.safeParse(req.body);
      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          errors.push({
            field: issue.path.join('.') || 'body',
            message: issue.message,
          });
        }
      } else {
        req.body = parsed.data;
      }
    }

    if (errors.length > 0) {
      next(new AppError(400, errors[0].message, errors));
      return;
    }

    next();
  };
}
