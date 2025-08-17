import { SignupResponseDTO, UserInput } from "../interfaces/DTOs/auth";
export declare const signUp: (userData: UserInput) => Promise<SignupResponseDTO>;
/**
 * Verify OTP and complete user registration
 */
export declare const verifyOtp: (email: string, otpCode: string) => Promise<{
    success: boolean;
    message: string;
    data: {
        user: {
            id: string;
            email: string;
            fullName: string;
            userType: import("@prisma/client").$Enums.UserRole;
            isEmailVerified: boolean;
        };
        accessToken: string;
        refreshToken: string;
    };
}>;
/**
 * Login user
 */
export declare const login: (email: string, password: string) => Promise<{
    success: boolean;
    message: string;
    data: {
        user: {
            id: string;
            email: string;
            fullName: string;
            userType: import("@prisma/client").$Enums.UserRole;
            isEmailVerified: true;
        };
        accessToken: string;
        refreshToken: string;
    };
}>;
/**
 * Refresh access token
 */
export declare const refreshToken: (refreshToken: string) => Promise<{
    success: boolean;
    message: string;
    data: {
        accessToken: string;
        refreshToken: string;
    };
}>;
/**
 * Logout user
 */
export declare const logout: (userId: string) => Promise<{
    success: boolean;
    message: string;
}>;
//# sourceMappingURL=auth.service.d.ts.map