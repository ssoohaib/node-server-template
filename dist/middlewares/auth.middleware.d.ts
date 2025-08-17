import { Request, Response, NextFunction } from 'express';
declare global {
    namespace Express {
        interface Request {
            user?: {
                userId: string;
                email: string;
                userType: string;
            };
        }
    }
}
/**
 * Middleware to verify JWT access token
 */
export declare const verifyToken: (req: Request, res: Response, next: NextFunction) => Promise<void>;
/**
 * Middleware to check if user has required role
 */
export declare const requireRole: (allowedRoles: string[]) => (req: Request, res: Response, next: NextFunction) => void;
/**
 * Middleware to check if user is verified
 */
export declare const requireVerifiedEmail: (req: Request, res: Response, next: NextFunction) => Promise<void>;
//# sourceMappingURL=auth.middleware.d.ts.map