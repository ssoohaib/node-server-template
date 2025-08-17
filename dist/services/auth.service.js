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
exports.logout = exports.refreshToken = exports.login = exports.verifyOtp = exports.signUp = void 0;
const prisma_client_1 = __importDefault(require("../config/prisma/prisma.client"));
const CustomError_1 = __importDefault(require("../shared/exceptions/CustomError"));
const bcrypt = __importStar(require("bcrypt"));
const otp_service_1 = require("./otp.service");
const jwt_service_1 = require("./jwt.service");
const email_service_1 = require("./email.service");
const logger_1 = __importDefault(require("../utils/logger"));
const signUp = async (userData) => {
    try {
        // Check if the user already exists
        const existingUser = await prisma_client_1.default.user.findUnique({
            where: { email: userData.email },
            select: { id: true, email: true }
        });
        if (existingUser) {
            throw new CustomError_1.default(409, "Email already exists");
        }
        // Hash the password
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(userData.password, saltRounds);
        // Create user with minimal required fields
        const user = await prisma_client_1.default.user.create({
            data: {
                email: userData.email,
                password: hashedPassword,
                fullName: `User_${Date.now()}`, // Temporary name
                dob: new Date('1990-01-01'), // Default DOB
                phoneNumber: `+1${Date.now()}`, // Temporary phone
                userType: 'USER',
                status: 'PENDING_VERIFICATION',
                isEmailVerified: false
            },
            select: {
                id: true,
                email: true,
                fullName: true,
                userType: true,
                isEmailVerified: true,
                createdAt: true
            }
        });
        if (!user) {
            throw new CustomError_1.default(500, "User creation failed");
        }
        // Generate and save OTP
        const verificationCode = await otp_service_1.OtpService.createOtp(user.id);
        // Generate JWT tokens
        const jwtPayload = {
            userId: user.id,
            email: user.email,
            userType: user.userType
        };
        const accessToken = jwt_service_1.JwtService.generateAccessToken(jwtPayload);
        const refreshToken = jwt_service_1.JwtService.generateRefreshToken(jwtPayload);
        // Save refresh token to database
        await jwt_service_1.JwtService.saveRefreshToken(user.id, refreshToken);
        await jwt_service_1.JwtService.updateAccessToken(user.id, accessToken);
        // Send verification email
        try {
            await (0, email_service_1.sendVerificationEmail)(user.email, verificationCode);
            logger_1.default.info(`Verification email sent to ${user.email}`);
        }
        catch (emailError) {
            logger_1.default.error(`Error sending verification email: ${emailError}`);
            // Don't fail the signup if email fails, just log it
        }
        return {
            success: true,
            message: "User registered successfully. Check your email for verification code.",
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    fullName: user.fullName,
                    userType: user.userType,
                    isEmailVerified: user.isEmailVerified
                },
                accessToken,
                refreshToken
            }
        };
    }
    catch (error) {
        if (error instanceof CustomError_1.default) {
            throw error;
        }
        logger_1.default.error(`Signup error: ${error}`);
        throw new CustomError_1.default(500, "Internal server error during signup");
    }
};
exports.signUp = signUp;
/**
 * Verify OTP and complete user registration
 */
const verifyOtp = async (email, otpCode) => {
    try {
        const result = await otp_service_1.OtpService.verifyOtp(email, otpCode);
        if (!result.success) {
            throw new CustomError_1.default(400, result.message);
        }
        // Get user details
        const user = await prisma_client_1.default.user.findUnique({
            where: { id: result.userId },
            select: {
                id: true,
                email: true,
                fullName: true,
                userType: true,
                isEmailVerified: true
            }
        });
        if (!user) {
            throw new CustomError_1.default(404, "User not found");
        }
        // Generate new tokens after verification
        const jwtPayload = {
            userId: user.id,
            email: user.email,
            userType: user.userType
        };
        const accessToken = jwt_service_1.JwtService.generateAccessToken(jwtPayload);
        const refreshToken = jwt_service_1.JwtService.generateRefreshToken(jwtPayload);
        // Update tokens in database
        await jwt_service_1.JwtService.saveRefreshToken(user.id, refreshToken);
        await jwt_service_1.JwtService.updateAccessToken(user.id, accessToken);
        return {
            success: true,
            message: "Email verified successfully",
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    fullName: user.fullName,
                    userType: user.userType,
                    isEmailVerified: user.isEmailVerified
                },
                accessToken,
                refreshToken
            }
        };
    }
    catch (error) {
        if (error instanceof CustomError_1.default) {
            throw error;
        }
        logger_1.default.error(`OTP verification error: ${error}`);
        throw new CustomError_1.default(500, "Internal server error during OTP verification");
    }
};
exports.verifyOtp = verifyOtp;
/**
 * Login user
 */
const login = async (email, password) => {
    try {
        // Find user by email
        const user = await prisma_client_1.default.user.findUnique({
            where: { email },
            select: {
                id: true,
                email: true,
                password: true,
                fullName: true,
                userType: true,
                isEmailVerified: true,
                status: true
            }
        });
        if (!user) {
            throw new CustomError_1.default(401, "Invalid email or password");
        }
        // Check if user is verified
        if (!user.isEmailVerified) {
            throw new CustomError_1.default(403, "Please verify your email before logging in");
        }
        // Check if user is active
        if (user.status !== 'ACTIVE') {
            throw new CustomError_1.default(403, "Account is not active");
        }
        // Verify password
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            throw new CustomError_1.default(401, "Invalid email or password");
        }
        // Generate tokens
        const jwtPayload = {
            userId: user.id,
            email: user.email,
            userType: user.userType
        };
        const accessToken = jwt_service_1.JwtService.generateAccessToken(jwtPayload);
        const refreshToken = jwt_service_1.JwtService.generateRefreshToken(jwtPayload);
        // Save refresh token
        await jwt_service_1.JwtService.saveRefreshToken(user.id, refreshToken);
        await jwt_service_1.JwtService.updateAccessToken(user.id, accessToken);
        // Update last login
        await prisma_client_1.default.user.update({
            where: { id: user.id },
            data: { lastLoginAt: new Date() }
        });
        return {
            success: true,
            message: "Login successful",
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    fullName: user.fullName,
                    userType: user.userType,
                    isEmailVerified: user.isEmailVerified
                },
                accessToken,
                refreshToken
            }
        };
    }
    catch (error) {
        if (error instanceof CustomError_1.default) {
            throw error;
        }
        logger_1.default.error(`Login error: ${error}`);
        throw new CustomError_1.default(500, "Internal server error during login");
    }
};
exports.login = login;
/**
 * Refresh access token
 */
const refreshToken = async (refreshToken) => {
    try {
        // Verify refresh token
        const payload = jwt_service_1.JwtService.verifyRefreshToken(refreshToken);
        // Validate token from database
        const isValid = await jwt_service_1.JwtService.validateRefreshToken(payload.userId, refreshToken);
        if (!isValid) {
            throw new CustomError_1.default(401, "Invalid refresh token");
        }
        // Get user details
        const user = await prisma_client_1.default.user.findUnique({
            where: { id: payload.userId },
            select: {
                id: true,
                email: true,
                fullName: true,
                userType: true,
                isEmailVerified: true
            }
        });
        if (!user) {
            throw new CustomError_1.default(404, "User not found");
        }
        // Generate new tokens
        const jwtPayload = {
            userId: user.id,
            email: user.email,
            userType: user.userType
        };
        const newAccessToken = jwt_service_1.JwtService.generateAccessToken(jwtPayload);
        const newRefreshToken = jwt_service_1.JwtService.generateRefreshToken(jwtPayload);
        // Update tokens in database
        await jwt_service_1.JwtService.saveRefreshToken(user.id, newRefreshToken);
        await jwt_service_1.JwtService.updateAccessToken(user.id, newAccessToken);
        return {
            success: true,
            message: "Token refreshed successfully",
            data: {
                accessToken: newAccessToken,
                refreshToken: newRefreshToken
            }
        };
    }
    catch (error) {
        if (error instanceof CustomError_1.default) {
            throw error;
        }
        logger_1.default.error(`Token refresh error: ${error}`);
        throw new CustomError_1.default(500, "Internal server error during token refresh");
    }
};
exports.refreshToken = refreshToken;
/**
 * Logout user
 */
const logout = async (userId) => {
    try {
        await jwt_service_1.JwtService.invalidateRefreshToken(userId);
        return {
            success: true,
            message: "Logged out successfully"
        };
    }
    catch (error) {
        logger_1.default.error(`Logout error: ${error}`);
        throw new CustomError_1.default(500, "Internal server error during logout");
    }
};
exports.logout = logout;
//# sourceMappingURL=auth.service.js.map