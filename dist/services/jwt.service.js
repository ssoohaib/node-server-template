"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JwtService = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const prisma_client_1 = __importDefault(require("../config/prisma/prisma.client"));
const logger_1 = __importDefault(require("../utils/logger"));
class JwtService {
    static ACCESS_TOKEN_SECRET = process.env.JWT_ACCESS_SECRET || 'your-access-secret-key';
    static REFRESH_TOKEN_SECRET = process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key';
    static ACCESS_TOKEN_EXPIRY = '15m';
    static REFRESH_TOKEN_EXPIRY = '7d';
    /**
     * Generate access token
     */
    static generateAccessToken(payload) {
        return jsonwebtoken_1.default.sign(payload, this.ACCESS_TOKEN_SECRET, { expiresIn: this.ACCESS_TOKEN_EXPIRY });
    }
    /**
     * Generate refresh token
     */
    static generateRefreshToken(payload) {
        return jsonwebtoken_1.default.sign(payload, this.REFRESH_TOKEN_SECRET, { expiresIn: this.REFRESH_TOKEN_EXPIRY });
    }
    /**
     * Verify access token
     */
    static verifyAccessToken(token) {
        try {
            return jsonwebtoken_1.default.verify(token, this.ACCESS_TOKEN_SECRET);
        }
        catch (error) {
            throw new Error('Invalid access token');
        }
    }
    /**
     * Verify refresh token
     */
    static verifyRefreshToken(token) {
        try {
            return jsonwebtoken_1.default.verify(token, this.REFRESH_TOKEN_SECRET);
        }
        catch (error) {
            throw new Error('Invalid refresh token');
        }
    }
    /**
     * Save refresh token to database
     */
    static async saveRefreshToken(userId, refreshToken) {
        try {
            // Delete existing sessions for this user
            await prisma_client_1.default.session.deleteMany({
                where: { userId }
            });
            // Create new session
            await prisma_client_1.default.session.create({
                data: {
                    userId,
                    refreshToken,
                    accessToken: '', // Will be updated when access token is generated
                    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
                    isActive: true
                }
            });
        }
        catch (error) {
            logger_1.default.error(`Error saving refresh token: ${error}`);
            throw new Error('Failed to save refresh token');
        }
    }
    /**
     * Update access token in session
     */
    static async updateAccessToken(userId, accessToken) {
        try {
            await prisma_client_1.default.session.updateMany({
                where: { userId, isActive: true },
                data: { accessToken }
            });
        }
        catch (error) {
            logger_1.default.error(`Error updating access token: ${error}`);
        }
    }
    /**
     * Validate refresh token from database
     */
    static async validateRefreshToken(userId, refreshToken) {
        try {
            const session = await prisma_client_1.default.session.findFirst({
                where: {
                    userId,
                    refreshToken,
                    isActive: true,
                    expiresAt: { gt: new Date() }
                }
            });
            return !!session;
        }
        catch (error) {
            logger_1.default.error(`Error validating refresh token: ${error}`);
            return false;
        }
    }
    /**
     * Invalidate refresh token
     */
    static async invalidateRefreshToken(userId) {
        try {
            await prisma_client_1.default.session.updateMany({
                where: { userId },
                data: { isActive: false }
            });
        }
        catch (error) {
            logger_1.default.error(`Error invalidating refresh token: ${error}`);
        }
    }
    /**
     * Clean up expired sessions
     */
    static async cleanupExpiredSessions() {
        try {
            await prisma_client_1.default.session.updateMany({
                where: {
                    expiresAt: { lt: new Date() },
                    isActive: true
                },
                data: { isActive: false }
            });
        }
        catch (error) {
            logger_1.default.error(`Error cleaning up expired sessions: ${error}`);
        }
    }
}
exports.JwtService = JwtService;
//# sourceMappingURL=jwt.service.js.map