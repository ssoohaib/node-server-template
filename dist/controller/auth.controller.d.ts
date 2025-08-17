import { NextFunction, Request, Response } from 'express';
/**
 * Register a new user
 * @route POST /api/auth/signup
 */
export declare const signup: (req: Request, res: Response, next: NextFunction) => Promise<void>;
/**
 * Verify OTP code
 * @route POST /api/auth/verify-otp
 */
export declare const verifyOtp: (req: Request, res: Response, next: NextFunction) => Promise<void>;
/**
 * Login user
 * @route POST /api/auth/login
 */
export declare const login: (req: Request, res: Response, next: NextFunction) => Promise<void>;
/**
 * Refresh access token
 * @route POST /api/auth/refresh-token
 */
export declare const refreshToken: (req: Request, res: Response, next: NextFunction) => Promise<void>;
/**
 * Logout user
 * @route POST /api/auth/logout
 */
export declare const logout: (req: Request, res: Response, next: NextFunction) => Promise<void>;
//# sourceMappingURL=auth.controller.d.ts.map