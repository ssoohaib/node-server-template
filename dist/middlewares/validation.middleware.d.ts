import { Request, Response, NextFunction } from 'express';
import { ZodType } from 'zod';
/**
 * Middleware to validate request data using Zod schemas
 */
export declare const validateRequest: (schema: ZodType<any>) => (req: Request, res: Response, next: NextFunction) => Promise<void>;
/**
 * Middleware to validate request query parameters using Zod schemas
 */
export declare const validateQuery: (schema: ZodType<any>) => (req: Request, res: Response, next: NextFunction) => Promise<void>;
/**
 * Middleware to validate request parameters using Zod schemas
 */
export declare const validateParams: (schema: ZodType<any>) => (req: Request, res: Response, next: NextFunction) => Promise<void>;
//# sourceMappingURL=validation.middleware.d.ts.map