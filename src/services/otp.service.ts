import prisma from "../config/prisma/prisma.client";
import { OtpType, OtpStatus } from "@prisma/client";
import CustomError from "../shared/exceptions/CustomError";
import logger from "../utils/logger";

export class OtpService {
    /**
     * Generate a random 6-digit OTP
     */
    static generateOtp(): string {
        return Math.floor(100000 + Math.random() * 900000).toString();
    }

    /**
     * Create and save OTP for user
     */
    static async createOtp(userId: string, type: OtpType = OtpType.EMAIL_VERIFICATION): Promise<string> {
        try {
            // Invalidate existing pending OTPs of the same type
            await prisma.otpVerification.updateMany({
                where: {
                    userId,
                    type,
                    status: OtpStatus.PENDING
                },
                data: {
                    status: OtpStatus.EXPIRED
                }
            });

            // Generate new OTP
            const otpCode = this.generateOtp();
            const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes from now

            // Save to database
            await prisma.otpVerification.create({
                data: {
                    userId,
                    otpCode,
                    type,
                    status: OtpStatus.PENDING,
                    expiresAt,
                    maxAttempts: 3,
                    attempts: 0
                }
            });

            logger.info(`OTP created for user ${userId}, type: ${type} - ${otpCode}`);
            return otpCode;
        } catch (error) {
            logger.error(`Error creating OTP: ${error}`);
            throw new CustomError(500, "Failed to generate OTP");
        }
    }

    /**
     * Verify OTP code
     */
    static async verifyOtp(email: string, otpCode: string, type: OtpType = OtpType.EMAIL_VERIFICATION): Promise<{
        success: boolean;
        message: string;
        userId?: string;
    }> {
        try {
            // Find user by email
            const user = await prisma.user.findUnique({
                where: { email },
                select: { id: true }
            });

            if (!user) {
                return { success: false, message: "User not found" };
            }

            // Find the OTP
            const otp = await prisma.otpVerification.findFirst({
                where: {
                    userId: user.id,
                    type,
                    status: OtpStatus.PENDING
                },
                orderBy: { createdAt: 'desc' }
            });

            if (!otp) {
                return { success: false, message: "No OTP found or OTP has expired" };
            }

            // Check if OTP is expired
            if (new Date() > otp.expiresAt) {
                await prisma.otpVerification.update({
                    where: { id: otp.id },
                    data: { status: OtpStatus.EXPIRED }
                });
                return { success: false, message: "OTP has expired" };
            }

            // Check if max attempts exceeded
            if (otp.attempts >= otp.maxAttempts) {
                await prisma.otpVerification.update({
                    where: { id: otp.id },
                    data: { status: OtpStatus.FAILED }
                });
                return { success: false, message: "Maximum OTP attempts exceeded" };
            }

            // Verify OTP code
            if (otp.otpCode !== otpCode) {
                await prisma.otpVerification.update({
                    where: { id: otp.id },
                    data: { attempts: otp.attempts + 1 }
                });
                return { success: false, message: "Invalid OTP code" };
            }

            // Mark OTP as verified and update user email verification status
            await prisma.$transaction([
                prisma.otpVerification.update({
                    where: { id: otp.id },
                    data: {
                        status: OtpStatus.VERIFIED,
                        verifiedAt: new Date()
                    }
                }),
                prisma.user.update({
                    where: { id: user.id },
                    data: {
                        isEmailVerified: true,
                        status: 'ACTIVE'
                    }
                })
            ]);

            logger.info(`OTP verified successfully for user ${user.id}`);
            return { success: true, message: "OTP verified successfully", userId: user.id };
        } catch (error) {
            logger.error(`Error verifying OTP: ${error}`);
            throw new CustomError(500, "Internal server error during OTP verification");
        }
    }

    /**
     * Clean up expired OTPs
     */
    static async cleanupExpiredOtps(): Promise<void> {
        try {
            const result = await prisma.otpVerification.updateMany({
                where: {
                    status: OtpStatus.PENDING,
                    expiresAt: {
                        lt: new Date()
                    }
                },
                data: {
                    status: OtpStatus.EXPIRED
                }
            });

            logger.info(`Cleaned up ${result.count} expired OTPs`);
        } catch (error) {
            logger.error(`Error cleaning up expired OTPs: ${error}`);
        }
    }
}
