import prisma from "../config/prisma/prisma.client";
import { SignupResponseDTO, SignupInput, OtpVerificationResponseDTO, LoginResponseDTO, OtpVerificationInput, LoginInput } from "../interfaces/DTOs/auth";
import CustomError from "../shared/exceptions/CustomError";
import * as bcrypt from 'bcrypt';
import { OtpService } from './otp.service';
import { JwtService } from './jwt.service';
import { EmailTemplatesService } from './email-templates.service';
import { OtpType } from '@prisma/client';
import logger from '../utils/logger';

export const signUp = async (userData: SignupInput): Promise<SignupResponseDTO> => {
    try {
        // Check if the user already exists
        const existingUser = await prisma.user.findUnique({
            where: { email: userData.email },
            select: { id: true, email: true }
        });

        if (existingUser) {
            throw new CustomError(409, "Email already exists");
        }

        // Hash the password before creating the user
        const saltRounds = 12;
        const hashedPassword = await bcrypt.hash(userData.password, saltRounds);

        // Create the user
        const user = await prisma.user.create({
            data: {
                email: userData.email,
                password: hashedPassword,
                firstName: userData.firstName || '',
                lastName: userData.lastName || '',
                role: userData.role,
                status: 'PENDING_VERIFICATION',
                isEmailVerified: false
            },
            select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                role: true,
                status: true,
                isEmailVerified: true
            }
        });

        if (!user) {
            throw new CustomError(500, "User creation failed");
        }

        // Generate OTP for email verification
        const otpCode = await OtpService.createOtp(user.id, OtpType.EMAIL_VERIFICATION);

        // Generate JWT tokens
        const jwtPayload = {
            sub: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            role: user.role,
            isEmailVerified: user.isEmailVerified
        };

        const accessToken = JwtService.generateAccessToken(jwtPayload);
        const refreshToken = JwtService.generateRefreshToken(jwtPayload);

        // Save refresh token to database
        await JwtService.saveRefreshToken(user.id, refreshToken);
        await JwtService.updateAccessToken(user.id, accessToken);

        // Send verification email asynchronously
        EmailTemplatesService.sendVerificationEmail(user.email, otpCode)
            .then(() => {
                logger.info(`Verification email sent to ${user.email}`);
            })
            .catch((error) => {
                logger.error(`Error sending verification email: ${error}`);
            });

        return {
            success: true,
            message: "User registered successfully. Check your email for verification code.",
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    role: user.role,
                    status: user.status,
                    isEmailVerified: user.isEmailVerified
                },
                accessToken,
                refreshToken
            },
            ...(process.env.NODE_ENV === 'development' ? { OTP: otpCode } : {})
        };
    } catch (error) {
        logger.error(`Signup error: ${error}`);
        if (error instanceof CustomError) {
            throw error;
        }
        throw new CustomError(500, "Internal server error during signup");
    }
};

/**
 * Verify OTP and complete user registration
 */
export const verifyOtp = async (otpData: OtpVerificationInput): Promise<OtpVerificationResponseDTO> => {
    try {
        const result = await OtpService.verifyOtp(otpData.email, otpData.otpCode);

        if (!result.success) {
            throw new CustomError(400, result.message);
        }

        // Get updated user details
        const user = await prisma.user.findUnique({
            where: { id: result.userId! },
            select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                role: true,
                status: true,
                isEmailVerified: true
            }
        });

        if (!user) {
            throw new CustomError(404, "User not found");
        }

        // Generate new tokens after verification
        const jwtPayload = {
            sub: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            role: user.role,
            isEmailVerified: user.isEmailVerified
        };

        const accessToken = JwtService.generateAccessToken(jwtPayload);
        const refreshToken = JwtService.generateRefreshToken(jwtPayload);

        // Update tokens in database
        await JwtService.saveRefreshToken(user.id, refreshToken);
        await JwtService.updateAccessToken(user.id, accessToken);

        // Send welcome email
        EmailTemplatesService.sendWelcomeEmail(user.email, user.firstName)
            .catch((error) => {
                logger.error(`Error sending welcome email: ${error}`);
            });

        return {
            success: true,
            message: "Email verified successfully",
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    role: user.role,
                    status: user.status,
                    isEmailVerified: user.isEmailVerified
                },
                accessToken,
                refreshToken
            }
        };
    } catch (error) {
        logger.error(`OTP verification error: ${error}`);
        if (error instanceof CustomError) {
            throw error;
        }
        throw new CustomError(500, "Internal server error during OTP verification");
    }
};

/**
 * Login user
 */
export const login = async (loginData: LoginInput): Promise<LoginResponseDTO> => {
    try {
        // Find user by email
        const user = await prisma.user.findUnique({
            where: { email: loginData.email },
            select: {
                id: true,
                email: true,
                password: true,
                firstName: true,
                lastName: true,
                role: true,
                status: true,
                isEmailVerified: true
            }
        });

        if (!user) {
            throw new CustomError(401, "Invalid email or password");
        }

        // Check if user is verified
        if (!user.isEmailVerified) {
            throw new CustomError(403, "Please verify your email before logging in");
        }

        // Check if user is active
        if (user.status !== 'ACTIVE') {
            throw new CustomError(403, "Account is not active");
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(loginData.password, user.password);
        if (!isPasswordValid) {
            throw new CustomError(401, "Invalid email or password");
        }

        // Generate tokens
        const jwtPayload = {
            sub: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            role: user.role,
            isEmailVerified: user.isEmailVerified
        };

        const accessToken = JwtService.generateAccessToken(jwtPayload);
        const refreshToken = JwtService.generateRefreshToken(jwtPayload);

        // Save refresh token
        await JwtService.saveRefreshToken(user.id, refreshToken);
        await JwtService.updateAccessToken(user.id, accessToken);

        // Update last login
        await prisma.user.update({
            where: { id: user.id },
            data: { lastLoginAt: new Date() }
        });

        return {
            success: true,
            message: "Login successful",
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    role: user.role,
                    status: user.status,
                    isEmailVerified: user.isEmailVerified
                },
                accessToken,
                refreshToken
            }
        };
    } catch (error) {
        logger.error(`Login error: ${error}`);
        if (error instanceof CustomError) {
            throw error;
        }
        throw new CustomError(500, "Internal server error during login");
    }
};

/**
 * Find user by ID (for middleware)
 */
export const findUserById = async (userId: string) => {
    try {
        return await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                role: true,
                status: true,
                isEmailVerified: true
            }
        });
    } catch (error) {
        logger.error(`Error finding user by ID: ${error}`);
        return null;
    }
};