import { NextFunction, Request, Response } from 'express';
import logger from '../utils/logger';
import * as authService from '../services/auth.service';
import CustomError from '../shared/exceptions/CustomError';
import { SignupInput, OtpVerificationInput, LoginInput } from '../interfaces/DTOs/auth';
import { JwtService } from '../services/jwt.service';

/**
 * Register a new user
 * @route POST /api/auth/signup
 */
export const signup = async (req: Request, res: Response, next: NextFunction) => {
    try {
        // Validate request body
        const userData: SignupInput = req.body;

        // Use auth service to create user
        const result = await authService.signUp(userData);

        // Return successful response
        res.status(201).json(result);
    } catch (error) {
        logger.error(`Signup error: ${error}`);
        next(error);
    }
};

/**
 * Verify OTP code
 * @route POST /api/auth/verify-otp
 */
export const verifyOtp = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const otpData: OtpVerificationInput = req.body;

        const result = await authService.verifyOtp(otpData);

        res.status(200).json(result);
    } catch (error) {
        logger.error(`OTP verification error: ${error}`);
        next(error);
    }
};

/**
 * Login user
 * @route POST /api/auth/login
 */
export const login = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const loginData: LoginInput = req.body;

        const result = await authService.login(loginData);

        res.status(200).json(result);
    } catch (error) {
        logger.error(`Login error: ${error}`);
        next(error);
    }
};

/**
 * Refresh access token
 * @route POST /api/auth/refresh-token
 */
export const refreshToken = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            throw new CustomError(400, "Refresh token is required");
        }

        const result = await JwtService.refreshAccessToken(refreshToken);

        res.status(200).json({
            success: true,
            message: "Token refreshed successfully",
            data: result
        });
    } catch (error) {
        logger.error(`Token refresh error: ${error}`);
        next(error);
    }
};

/**
 * Logout user
 * @route POST /api/auth/logout
 */
export const logout = async (req: Request, res: Response, next: NextFunction) => {
    try {
        // Get user ID from token (set by auth middleware)
        const userId = req.user?.sub;

        if (!userId) {
            throw new CustomError(401, "User not authenticated");
        }

        await JwtService.invalidateRefreshToken(userId);

        res.status(200).json({
            success: true,
            message: "Logged out successfully"
        });
    } catch (error) {
        logger.error(`Logout error: ${error}`);
        next(error);
    }
};