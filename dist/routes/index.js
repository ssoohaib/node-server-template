"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_routes_1 = __importDefault(require("./auth.routes"));
require("module-alias/register");
const router = (0, express_1.Router)();
// Health check for API routes
router.get('/', (_req, res) => {
    res.status(200).json({ message: 'API is running' });
});
// Register all route modules
router.use('/auth', auth_routes_1.default);
exports.default = router;
//# sourceMappingURL=index.js.map