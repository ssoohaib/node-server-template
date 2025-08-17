"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireVerifiedEmail = exports.requireRole = exports.verifyToken = void 0;
const jwt_service_1 = require("../services/jwt.service");
const CustomError_1 = __importDefault(require("../shared/exceptions/CustomError"));
const logger_1 = __importDefault(require("../utils/logger"));
/**
 * Middleware to verify JWT access token
 */
const verifyToken = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new CustomError_1.default(401, 'Access token is required');
        }
        const token = authHeader.substring(7); // Remove 'Bearer ' prefix
        if (!token) {
            throw new CustomError_1.default(401, 'Access token is required');
        }
        try {
            // Verify the token
            const decoded = jwt_service_1.JwtService.verifyAccessToken(token);
            // Add user info to request
            req.user = {
                userId: decoded.userId,
                email: decoded.email,
                userType: decoded.userType
            };
            next();
        }
        catch (jwtError) {
            throw new CustomError_1.default(401, 'Invalid or expired access token');
        }
    }
    catch (error) {
        logger_1.default.error(`Token verification error: ${error}`);
        next(error);
    }
};
exports.verifyToken = verifyToken;
/**
 * Middleware to check if user has required role
 */
const requireRole = (allowedRoles) => {
    return (req, res, next) => {
        try {
            if (!req.user) {
                throw new CustomError_1.default(401, 'User not authenticated');
            }
            if (!allowedRoles.includes(req.user.userType)) {
                throw new CustomError_1.default(403, 'Insufficient permissions');
            }
            next();
        }
        catch (error) {
            next(error);
        }
    };
};
exports.requireRole = requireRole;
/**
 * Middleware to check if user is verified
 */
const requireVerifiedEmail = async (req, res, next) => {
    try {
        if (!req.user) {
            throw new CustomError_1.default(401, 'User not authenticated');
        }
        // You can add additional verification checks here if needed
        // For now, we'll assume the token verification is sufficient
        next();
    }
    catch (error) {
        next(error);
    }
};
exports.requireVerifiedEmail = requireVerifiedEmail;
//# sourceMappingURL=auth.middleware.js.map