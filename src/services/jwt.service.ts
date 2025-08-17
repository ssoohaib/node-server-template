import jwt from 'jsonwebtoken';
import prisma from '../config/prisma/prisma.client';
import env from '../config/env';
import logger from '../utils/logger';
import CustomError from '../shared/exceptions/CustomError';

interface JwtPayload {
    sub: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    isEmailVerified: boolean;
}

export class JwtService {
    private static readonly ACCESS_TOKEN_SECRET = env.JWT_SECRET;
    private static readonly REFRESH_TOKEN_SECRET = process.env.JWT_REFRESH_SECRET || env.JWT_SECRET + '_refresh';
    private static readonly ACCESS_TOKEN_EXPIRY = '1d';
    private static readonly REFRESH_TOKEN_EXPIRY = '7d';

    /**
     * Generate access token
     */
    static generateAccessToken(payload: JwtPayload): string {
        return jwt.sign(
            {
                sub: payload.sub,
                firstName: payload.firstName,
                lastName: payload.lastName,
                email: payload.email,
                role: payload.role,
                isEmailVerified: payload.isEmailVerified
            },
            this.ACCESS_TOKEN_SECRET,
            { expiresIn: this.ACCESS_TOKEN_EXPIRY }
        );
    }

    /**
     * Generate refresh token
     */
    static generateRefreshToken(payload: JwtPayload): string {
        return jwt.sign(
            {
                sub: payload.sub,
                firstName: payload.firstName,
                lastName: payload.lastName,
                email: payload.email
            },
            this.REFRESH_TOKEN_SECRET,
            { expiresIn: this.REFRESH_TOKEN_EXPIRY }
        );
    }

    /**
     * Verify access token
     */
    static verifyAccessToken(token: string): any {
        try {
            return jwt.verify(token, this.ACCESS_TOKEN_SECRET);
        } catch (error) {
            throw new CustomError(401, 'Invalid or expired access token');
        }
    }

    /**
     * Verify refresh token
     */
    static verifyRefreshToken(token: string): any {
        try {
            return jwt.verify(token, this.REFRESH_TOKEN_SECRET);
        } catch (error) {
            throw new CustomError(401, 'Invalid or expired refresh token');
        }
    }

    /**
     * Save refresh token to database
     */
    static async saveRefreshToken(userId: string, refreshToken: string): Promise<void> {
        try {
            const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

            // Invalidate existing active sessions for this user
            await prisma.session.updateMany({
                where: {
                    userId,
                    isActive: true
                },
                data: {
                    isActive: false
                }
            });

            // Create new session
            await prisma.session.create({
                data: {
                    userId,
                    accessToken: '', // Will be updated separately
                    refreshToken,
                    expiresAt,
                    isActive: true
                }
            });

            logger.info(`Refresh token saved for user ${userId}`);
        } catch (error) {
            logger.error(`Error saving refresh token: ${error}`);
            throw new CustomError(500, 'Failed to save refresh token');
        }
    }

    /**
     * Update access token in session
     */
    static async updateAccessToken(userId: string, accessToken: string): Promise<void> {
        try {
            await prisma.session.updateMany({
                where: {
                    userId,
                    isActive: true
                },
                data: {
                    accessToken
                }
            });

            logger.info(`Access token updated for user ${userId}`);
        } catch (error) {
            logger.error(`Error updating access token: ${error}`);
            throw new CustomError(500, 'Failed to update access token');
        }
    }

    /**
     * Validate refresh token from database
     */
    static async validateRefreshToken(userId: string, refreshToken: string): Promise<boolean> {
        try {
            const session = await prisma.session.findFirst({
                where: {
                    userId,
                    refreshToken,
                    isActive: true,
                    expiresAt: {
                        gt: new Date()
                    }
                }
            });

            return !!session;
        } catch (error) {
            logger.error(`Error validating refresh token: ${error}`);
            return false;
        }
    }

    /**
     * Invalidate refresh token
     */
    static async invalidateRefreshToken(userId: string): Promise<void> {
        try {
            await prisma.session.updateMany({
                where: {
                    userId,
                    isActive: true
                },
                data: {
                    isActive: false
                }
            });

            logger.info(`Refresh token invalidated for user ${userId}`);
        } catch (error) {
            logger.error(`Error invalidating refresh token: ${error}`);
            throw new CustomError(500, 'Failed to invalidate refresh token');
        }
    }

    /**
     * Clean up expired sessions
     */
    static async cleanupExpiredSessions(): Promise<void> {
        try {
            const result = await prisma.session.updateMany({
                where: {
                    expiresAt: {
                        lt: new Date()
                    }
                },
                data: {
                    isActive: false
                }
            });

            logger.info(`Cleaned up ${result.count} expired sessions`);
        } catch (error) {
            logger.error(`Error cleaning up expired sessions: ${error}`);
        }
    }

    /**
     * Refresh access token using refresh token
     */
    static async refreshAccessToken(refreshToken: string): Promise<{
        accessToken: string;
        refreshToken: string;
    }> {
        try {
            // Verify refresh token
            const decoded = this.verifyRefreshToken(refreshToken);
            
            // Validate refresh token in database
            const isValid = await this.validateRefreshToken(decoded.sub, refreshToken);
            if (!isValid) {
                throw new CustomError(401, 'Invalid refresh token');
            }

            // Get user details
            const user = await prisma.user.findUnique({
                where: { id: decoded.sub },
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    email: true,
                    role: true,
                    isEmailVerified: true
                }
            });

            if (!user) {
                throw new CustomError(404, 'User not found');
            }

            // Generate new tokens
            const payload: JwtPayload = {
                sub: user.id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                role: user.role,
                isEmailVerified: user.isEmailVerified
            };

            const newAccessToken = this.generateAccessToken(payload);
            const newRefreshToken = this.generateRefreshToken(payload);

            // Update session with new tokens
            await this.saveRefreshToken(user.id, newRefreshToken);
            await this.updateAccessToken(user.id, newAccessToken);

            return {
                accessToken: newAccessToken,
                refreshToken: newRefreshToken
            };
        } catch (error) {
            logger.error(`Error refreshing access token: ${error}`);
            if (error instanceof CustomError) {
                throw error;
            }
            throw new CustomError(500, 'Failed to refresh access token');
        }
    }
}
