"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const env_1 = __importDefault(require("./config/env"));
const logger_1 = __importDefault(require("./utils/logger"));
const routes_1 = __importDefault(require("./routes"));
const error_middleware_1 = __importDefault(require("./middlewares/error.middleware"));
const prisma_client_1 = __importDefault(require("./config/prisma/prisma.client"));
const allowed_origins_1 = require("./config/origins/allowed.origins");
// Initialize Express application
const app = (0, express_1.default)();
if (!env_1.default) {
    logger_1.default.error("Environment variables are not loaded");
    process.exit(1);
}
;
// CORS configuration
const corsOptions = {
    origin: (origin, callback) => {
        if (process.env.NODE_ENV === "DEVELOPMENT" || process.env.NODE_ENV === "LOCAL") {
            return callback(null, true);
        }
        if (!origin || allowed_origins_1.allowedOrigins.includes(origin)) {
            callback(null, true);
        }
        else {
            logger_1.default.warn(`CORS Denied for: ${origin}`);
            callback(new Error("Not allowed by CORS"));
        }
    },
    credentials: true,
};
// Middleware setup
app.use((0, cors_1.default)(corsOptions));
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
// Health check route
app.get('/', (_req, res) => {
    res.status(200).json({
        status: 'OK',
        timestamp: new Date(),
        message: 'SportsMe server'
    });
});
// API routes
app.use('/api', routes_1.default);
// Error handler middleware
app.use(error_middleware_1.default);
// Server initialization
const PORT = env_1.default.PORT;
const server = app.listen(PORT, '0.0.0.0', () => {
    logger_1.default.info(`Server running on port ${PORT} in ${env_1.default.NODE_ENV} mode`);
    logger_1.default.info(`Connecting to database...`);
});
// Graceful shutdown handling
const gracefulShutdown = async () => {
    logger_1.default.info('Shutting down server...');
    server.close(async () => {
        logger_1.default.info('Express server closed');
        await prisma_client_1.default.$disconnect();
        logger_1.default.info('Database connection closed');
        process.exit(0);
    });
};
// Event listeners for termination signals
process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);
exports.default = app;
//# sourceMappingURL=server.js.map