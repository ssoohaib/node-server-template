import { signupSchema, otpVerificationSchema, loginSchema } from '../interfaces/schemas/create/auth';
import { validateData, verifyToken } from '../middlewares/auth.middleware';
import { Router } from 'express';
import * as authController from '../controller/auth.controller';

const router = Router();

// Public routes - no authentication required
router.post('/signup', validateData(signupSchema), authController.signup);
router.post('/verify-otp', validateData(otpVerificationSchema), authController.verifyOtp);
router.post('/login', validateData(loginSchema), authController.login);
router.post('/refresh-token', authController.refreshToken);

// Protected routes - authentication required
router.post('/logout', verifyToken, authController.logout);

export default router;