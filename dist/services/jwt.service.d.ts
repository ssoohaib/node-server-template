export declare class JwtService {
    private static readonly ACCESS_TOKEN_SECRET;
    private static readonly REFRESH_TOKEN_SECRET;
    private static readonly ACCESS_TOKEN_EXPIRY;
    private static readonly REFRESH_TOKEN_EXPIRY;
    /**
     * Generate access token
     */
    static generateAccessToken(payload: any): string;
    /**
     * Generate refresh token
     */
    static generateRefreshToken(payload: any): string;
    /**
     * Verify access token
     */
    static verifyAccessToken(token: string): any;
    /**
     * Verify refresh token
     */
    static verifyRefreshToken(token: string): any;
    /**
     * Save refresh token to database
     */
    static saveRefreshToken(userId: string, refreshToken: string): Promise<void>;
    /**
     * Update access token in session
     */
    static updateAccessToken(userId: string, accessToken: string): Promise<void>;
    /**
     * Validate refresh token from database
     */
    static validateRefreshToken(userId: string, refreshToken: string): Promise<boolean>;
    /**
     * Invalidate refresh token
     */
    static invalidateRefreshToken(userId: string): Promise<void>;
    /**
     * Clean up expired sessions
     */
    static cleanupExpiredSessions(): Promise<void>;
}
//# sourceMappingURL=jwt.service.d.ts.map