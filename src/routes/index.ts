import { Router } from 'express';
import authRoutes from './auth.routes';
import 'module-alias/register';
import userRoutes from './user.routes';
const router = Router();

// Health check for API routes
router.get('/', (_req, res) => {
  res.status(200).json({ message: 'API is running' });
});

// Register all route modules
router.use('/auth', authRoutes);
router.use('/user', userRoutes);

export default router;