import { OtpType } from "@prisma/client";
export declare class OtpService {
    /**
     * Generate a random 6-digit OTP
     */
    static generateOtp(): string;
    /**
     * Create and save OTP for user
     */
    static createOtp(userId: string, type?: OtpType): Promise<string>;
    /**
     * Verify OTP code
     */
    static verifyOtp(email: string, otpCode: string, type?: OtpType): Promise<{
        success: boolean;
        userId?: string;
        message: string;
    }>;
    /**
     * Check if OTP is expired
     */
    static isOtpExpired(userId: string, type?: OtpType): Promise<boolean>;
    /**
     * Clean up expired OTPs
     */
    static cleanupExpiredOtps(): Promise<void>;
}
//# sourceMappingURL=otp.service.d.ts.map