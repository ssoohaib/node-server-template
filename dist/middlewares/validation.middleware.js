"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateParams = exports.validateQuery = exports.validateRequest = void 0;
const CustomError_1 = __importDefault(require("../shared/exceptions/CustomError"));
/**
 * Middleware to validate request data using Zod schemas
 */
const validateRequest = (schema) => {
    return async (req, res, next) => {
        try {
            // Validate request body
            const validatedData = await schema.parseAsync(req.body);
            // Replace request body with validated data
            req.body = validatedData;
            next();
        }
        catch (error) {
            if (error.errors && Array.isArray(error.errors)) {
                // Zod validation error
                const errorMessage = error.errors.map((err) => err.message).join(', ');
                next(new CustomError_1.default(400, `Validation error: ${errorMessage}`));
            }
            else {
                next(new CustomError_1.default(400, 'Invalid request data'));
            }
        }
    };
};
exports.validateRequest = validateRequest;
/**
 * Middleware to validate request query parameters using Zod schemas
 */
const validateQuery = (schema) => {
    return async (req, res, next) => {
        try {
            const validatedData = await schema.parseAsync(req.query);
            req.query = validatedData;
            next();
        }
        catch (error) {
            if (error.errors && Array.isArray(error.errors)) {
                const errorMessage = error.errors.map((err) => err.message).join(', ');
                next(new CustomError_1.default(400, `Query validation error: ${errorMessage}`));
            }
            else {
                next(new CustomError_1.default(400, 'Invalid query parameters'));
            }
        }
    };
};
exports.validateQuery = validateQuery;
/**
 * Middleware to validate request parameters using Zod schemas
 */
const validateParams = (schema) => {
    return async (req, res, next) => {
        try {
            const validatedData = await schema.parseAsync(req.params);
            req.params = validatedData;
            next();
        }
        catch (error) {
            if (error.errors && Array.isArray(error.errors)) {
                const errorMessage = error.errors.map((err) => err.message).join(', ');
                next(new CustomError_1.default(400, `Parameter validation error: ${errorMessage}`));
            }
            else {
                next(new CustomError_1.default(400, 'Invalid request parameters'));
            }
        }
    };
};
exports.validateParams = validateParams;
//# sourceMappingURL=validation.middleware.js.map