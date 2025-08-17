import prisma from "../config/prisma/prisma.client";
import { UserUpdateInput, UserUpdateResponseDTO } from "../interfaces/DTOs/user";
import logger from '../utils/logger';
import CustomError from "../shared/exceptions/CustomError";

export const updateUser = async (
    userData: UserUpdateInput,
    userId: string
): Promise<UserUpdateResponseDTO> => {
    try {
        const user = await prisma.user.update({
            where: { id: userId },
            data: {
                firstName: userData.firstName ?? "",
                lastName: userData.lastName ?? "",
                avatar: userData.avatar ?? "",
                aadharCardImageUrl: userData.aadharCardImageUrl ?? "",
            }
        });
        return {
            success: true,
            message: 'User updated successfully',
            data: {
                ...user,
                avatar: user.avatar ?? "",
                aadharCardImageUrl: user.aadharCardImageUrl ?? ""
            }
        };
    } catch (error) {
        logger.error(`Update user error: ${error}`);
        throw new CustomError(500, "Failed to update user");
    }
}

export const userNameAlreadyExists = async (userName: string): Promise<boolean> => {
    logger.info(`Checking if user name already exists: ${userName}`);
    
    const user = await prisma.user.findUnique({
      where: { userName },
      select: { id: true }, // only fetch minimal
    });
  
    logger.info("Raw user value:", user);
    console.log("Raw user value:", user);
  
    return !!user; // returns true if object, false if null
  };