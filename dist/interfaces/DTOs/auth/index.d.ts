import { z } from 'zod';
import { userSchema, extendedUserSchema } from '../../schemas/create/auth';
export type UserInput = z.infer<typeof userSchema>;
export type ExtendedUserInput = z.infer<typeof extendedUserSchema>;
export interface UserOutput {
    id: string;
    email: string;
    fullName?: string;
    dob?: Date;
    phoneNumber?: string;
    userType: 'USER' | 'COACH' | 'MODERATOR' | 'ADMIN';
    isEmailVerified: boolean;
}
export interface OtpVerificationInput {
    email: string;
    otpCode: string;
}
export interface OtpVerificationResponse {
    success: boolean;
    message: string;
    data?: {
        user: UserOutput;
        accessToken: string;
        refreshToken: string;
    };
}
export interface SignupResponseDTO {
    success: boolean;
    message: string;
    data: {
        user: UserOutput;
        accessToken: string;
        refreshToken: string;
    };
}
//# sourceMappingURL=index.d.ts.map