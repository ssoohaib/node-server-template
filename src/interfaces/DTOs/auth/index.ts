import { z } from 'zod';
import { signupSchema, otpVerificationSchema, loginSchema } from '../../schemas/create/auth';

// Inferred DTOs from the Zod schemas
export type SignupInput = z.infer<typeof signupSchema>;
export type OtpVerificationInput = z.infer<typeof otpVerificationSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

export interface UserOutput {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    role: string;
    status: string;
    isEmailVerified: boolean;
    aadharCardImageUrl?: string;
    avatar?: string;
}

// Response DTOs
export interface SignupResponseDTO {
    success: boolean;
    message: string;
    data: {
        user: UserOutput;
        accessToken: string;
        refreshToken: string;
    };
    OTP?: string; // Only in development
}

export interface OtpVerificationResponseDTO {
    success: boolean;
    message: string;
    data: {
        user: UserOutput;
        accessToken: string;
        refreshToken: string;
    };
}

export interface LoginResponseDTO {
    success: boolean;
    message: string;
    data: {
        user: UserOutput;
        accessToken: string;
        refreshToken: string;
    };
}