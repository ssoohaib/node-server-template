"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logout = exports.refreshToken = exports.login = exports.verifyOtp = exports.signup = void 0;
const logger_1 = __importDefault(require("../utils/logger"));
const authService = __importStar(require("../services/auth.service"));
const CustomError_1 = __importDefault(require("../shared/exceptions/CustomError"));
/**
 * Register a new user
 * @route POST /api/auth/signup
 */
const signup = async (req, res, next) => {
    try {
        // Validate request body
        const userData = req.body;
        // Use auth service to create user
        const result = await authService.signUp(userData);
        // Return successful response
        res.status(201).json(result);
    }
    catch (error) {
        logger_1.default.error(`Signup error: ${error}`);
        next(error);
    }
};
exports.signup = signup;
/**
 * Verify OTP code
 * @route POST /api/auth/verify-otp
 */
const verifyOtp = async (req, res, next) => {
    try {
        const { email, otpCode } = req.body;
        if (!email || !otpCode) {
            throw new CustomError_1.default(400, "Email and OTP code are required");
        }
        const result = await authService.verifyOtp(email, otpCode);
        res.status(200).json(result);
    }
    catch (error) {
        logger_1.default.error(`OTP verification error: ${error}`);
        next(error);
    }
};
exports.verifyOtp = verifyOtp;
/**
 * Login user
 * @route POST /api/auth/login
 */
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            throw new CustomError_1.default(400, "Email and password are required");
        }
        const result = await authService.login(email, password);
        res.status(200).json(result);
    }
    catch (error) {
        logger_1.default.error(`Login error: ${error}`);
        next(error);
    }
};
exports.login = login;
/**
 * Refresh access token
 * @route POST /api/auth/refresh-token
 */
const refreshToken = async (req, res, next) => {
    try {
        const { refreshToken } = req.body;
        if (!refreshToken) {
            throw new CustomError_1.default(400, "Refresh token is required");
        }
        const result = await authService.refreshToken(refreshToken);
        res.status(200).json(result);
    }
    catch (error) {
        logger_1.default.error(`Token refresh error: ${error}`);
        next(error);
    }
};
exports.refreshToken = refreshToken;
/**
 * Logout user
 * @route POST /api/auth/logout
 */
const logout = async (req, res, next) => {
    try {
        // Get user ID from JWT token (will be set by auth middleware)
        const userId = req.user?.userId;
        if (!userId) {
            throw new CustomError_1.default(401, "User not authenticated");
        }
        const result = await authService.logout(userId);
        res.status(200).json(result);
    }
    catch (error) {
        logger_1.default.error(`Logout error: ${error}`);
        next(error);
    }
};
exports.logout = logout;
//# sourceMappingURL=auth.controller.js.map