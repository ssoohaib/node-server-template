import { z } from 'zod';
import { userUpdateSchema } from '../../schemas/update/user';
import { UserOutput } from '../auth';

export type UserUpdateInput = z.infer<typeof userUpdateSchema>;

export interface UserUpdateResponseDTO {
    success: boolean;
    message: string;
    data: UserOutput;
}