import { userUpdateSchema } from '../interfaces/schemas/update/user';
import { validateData, verifyToken } from '../middlewares/auth.middleware';
import { Router } from 'express';
import * as userController from '../controller/user.controller';

const router = Router();

router.patch('/update', verifyToken, validateData(userUpdateSchema), userController.updateUser);
router.get('/user-name-already-exists/:userName', userController.userNameAlreadyExists);

export default router;