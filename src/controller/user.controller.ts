import { NextFunction, Request, Response } from 'express';
import logger from '../utils/logger';
import CustomError from '../shared/exceptions/CustomError';
import { UserUpdateInput } from '../interfaces/DTOs/user';
import * as userService from '../services/user.service';

export const updateUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userData: UserUpdateInput = req.body;
        const user = await userService.updateUser(userData, req.user.sub);
        res.status(200).json({
            success: true,
            message: 'User updated successfully',
            data: user
        });
    } catch (error) {
        logger.error(`Update user error: ${error}`);
        next(error);
    }
}

export const userNameAlreadyExists = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userName = req.params.userName as string;
      const exists = await userService.userNameAlreadyExists(userName);
  
      res.status(200).json({
        success: true,
        isAvailable: !exists,
        message: exists 
          ? 'User name already exists' 
          : 'User name is available',
        data: exists,
      });
    } catch (error) {
      logger.error(`User name already exists error: ${error}`);
      next(error);
    }
  };