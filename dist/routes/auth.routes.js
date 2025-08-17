"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_controller_1 = require("../controller/auth.controller");
const auth_1 = require("../interfaces/schemas/create/auth");
const validation_middleware_1 = require("../middlewares/validation.middleware");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const router = (0, express_1.Router)();
// Public routes (no authentication required)
router.post('/signup', (0, validation_middleware_1.validateRequest)(auth_1.userSchema), auth_controller_1.signup);
router.post('/verify-otp', auth_controller_1.verifyOtp);
router.post('/login', auth_controller_1.login);
router.post('/refresh-token', auth_controller_1.refreshToken);
// Protected routes (authentication required)
router.post('/logout', auth_middleware_1.verifyToken, auth_controller_1.logout);
exports.default = router;
//# sourceMappingURL=auth.routes.js.map