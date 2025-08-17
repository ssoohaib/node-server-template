"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OtpService = void 0;
const prisma_client_1 = __importDefault(require("../config/prisma/prisma.client"));
const client_1 = require("@prisma/client");
const logger_1 = __importDefault(require("../utils/logger"));
class OtpService {
    /**
     * Generate a random 6-digit OTP
     */
    static generateOtp() {
        return Math.floor(100000 + Math.random() * 900000).toString();
    }
    /**
     * Create and save OTP for user
     */
    static async createOtp(userId, type = client_1.OtpType.EMAIL_VERIFICATION) {
        const otpCode = this.generateOtp();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes expiration
        // Delete any existing pending OTPs for this user and type
        await prisma_client_1.default.otpVerification.deleteMany({
            where: {
                userId,
                type,
                status: client_1.OtpStatus.PENDING
            }
        });
        // Create new OTP
        await prisma_client_1.default.otpVerification.create({
            data: {
                userId,
                otpCode,
                type,
                expiresAt,
                status: client_1.OtpStatus.PENDING
            }
        });
        return otpCode;
    }
    /**
     * Verify OTP code
     */
    static async verifyOtp(email, otpCode, type = client_1.OtpType.EMAIL_VERIFICATION) {
        try {
            // Find user by email
            const user = await prisma_client_1.default.user.findUnique({
                where: { email },
                select: { id: true }
            });
            if (!user) {
                return { success: false, message: "User not found" };
            }
            // Find the OTP
            const otp = await prisma_client_1.default.otpVerification.findFirst({
                where: {
                    userId: user.id,
                    type,
                    status: client_1.OtpStatus.PENDING
                },
                orderBy: { createdAt: 'desc' }
            });
            if (!otp) {
                return { success: false, message: "No OTP found" };
            }
            // Check if OTP is expired
            if (new Date() > otp.expiresAt) {
                await prisma_client_1.default.otpVerification.update({
                    where: { id: otp.id },
                    data: { status: client_1.OtpStatus.EXPIRED }
                });
                return { success: false, message: "OTP has expired" };
            }
            // Check if max attempts exceeded
            if (otp.attempts >= otp.maxAttempts) {
                await prisma_client_1.default.otpVerification.update({
                    where: { id: otp.id },
                    data: { status: client_1.OtpStatus.FAILED }
                });
                return { success: false, message: "Maximum OTP attempts exceeded" };
            }
            // Verify OTP code
            if (otp.otpCode !== otpCode) {
                await prisma_client_1.default.otpVerification.update({
                    where: { id: otp.id },
                    data: { attempts: otp.attempts + 1 }
                });
                return { success: false, message: "Invalid OTP code" };
            }
            // Mark OTP as verified
            await prisma_client_1.default.otpVerification.update({
                where: { id: otp.id },
                data: {
                    status: client_1.OtpStatus.VERIFIED,
                    verifiedAt: new Date()
                }
            });
            // Mark user email as verified
            await prisma_client_1.default.user.update({
                where: { id: user.id },
                data: { isEmailVerified: true }
            });
            return { success: true, userId: user.id, message: "OTP verified successfully" };
        }
        catch (error) {
            logger_1.default.error(`OTP verification error: ${error}`);
            return { success: false, message: "Internal server error" };
        }
    }
    /**
     * Check if OTP is expired
     */
    static async isOtpExpired(userId, type = client_1.OtpType.EMAIL_VERIFICATION) {
        const otp = await prisma_client_1.default.otpVerification.findFirst({
            where: {
                userId,
                type,
                status: client_1.OtpStatus.PENDING
            },
            orderBy: { createdAt: 'desc' }
        });
        if (!otp)
            return true;
        return new Date() > otp.expiresAt;
    }
    /**
     * Clean up expired OTPs
     */
    static async cleanupExpiredOtps() {
        try {
            await prisma_client_1.default.otpVerification.updateMany({
                where: {
                    expiresAt: { lt: new Date() },
                    status: client_1.OtpStatus.PENDING
                },
                data: { status: client_1.OtpStatus.EXPIRED }
            });
        }
        catch (error) {
            logger_1.default.error(`Error cleaning up expired OTPs: ${error}`);
        }
    }
}
exports.OtpService = OtpService;
//# sourceMappingURL=otp.service.js.map