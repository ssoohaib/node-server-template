"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = errorHandler;
const logger_1 = __importDefault(require("../utils/logger"));
const zod_1 = require("zod");
const CustomError_1 = __importDefault(require("../shared/exceptions/CustomError"));
const NotFoundException_1 = __importDefault(require("../shared/exceptions/NotFoundException"));
const library_1 = require("@prisma/client/runtime/library");
function errorHandler(error, req, res, _next) {
    logger_1.default.error(`An error occurred in ${req.method} ${req.path}:`, error);
    // Handle Zod validation errors
    if (error instanceof zod_1.ZodError) {
        const issues = error.issues;
        if (issues && issues.length > 0) {
            const firstIssue = issues[0];
            if (firstIssue && firstIssue.message.includes("Required")) {
                res.status(400).json({ message: `Missing required field: ${firstIssue.path.join('.')}` });
                return;
            }
            if (firstIssue) {
                res.status(400).json({ message: firstIssue.message || "Validation error" });
                return;
            }
        }
        res.status(400).json({ message: "Validation error" });
        return;
    }
    // Handle custom not found errors
    if (error instanceof NotFoundException_1.default) {
        res.status(error.statusCode).json({ message: error.message });
        return;
    }
    // Handle other custom errors
    if (error instanceof CustomError_1.default) {
        res.status(error.statusCode).json({ message: error.message });
        return;
    }
    // Handle Prisma errors
    if (error instanceof library_1.PrismaClientKnownRequestError) {
        if (error.code === "P2003") {
            res.status(400).json({
                message: `The provided id(s) needed to create ${error.meta?.modelName || 'record'} was not found`,
            });
            return;
        }
        if (error.code === "P2002") {
            const target = Array.isArray(error.meta?.target)
                ? error.meta?.target.join(', ')
                : error.meta?.target || 'fields';
            res.status(400).json({
                message: `The following field(s) used to create ${error.meta?.modelName || 'record'} is/are already taken: ${target}`,
            });
            return;
        }
        res.status(400).json({
            message: error.meta?.cause || error.message,
        });
        return;
    }
    // Handle other Prisma error types
    if (error instanceof library_1.PrismaClientValidationError ||
        error instanceof library_1.PrismaClientUnknownRequestError) {
        const errorMessage = getErrorMessageFromPrismaError(error.message);
        res.status(400).json({ message: errorMessage });
        return;
    }
    if (error instanceof library_1.PrismaClientInitializationError) {
        res.status(500).json({
            message: "Unable to reach the database server",
        });
        return;
    }
    // Handle generic errors
    if (error instanceof Error) {
        res.status(500).json({
            message: error.message,
            error: "Something went wrong",
        });
        return;
    }
    // Fallback for unknown error types
    res.status(500).json({
        message: "An unknown error occurred",
        error: "Internal Server Error",
    });
}
function getErrorMessageFromPrismaError(error) {
    const errorMessageParts = error.split("\n");
    const lastPart = errorMessageParts[errorMessageParts.length - 1];
    return lastPart || "Database error";
}
//# sourceMappingURL=error.middleware.js.map