import { z } from 'zod';

// User update schema
export const userUpdateSchema = z.object({
  userName: z.string().min(2, "Username must be at least 2 characters").max(100, "Username must be at most 100 characters").optional(),
  firstName: z.string().min(2, "First name must be at least 2 characters").max(100, "First name must be at most 100 characters").optional(),
  lastName: z.string().min(2, "Last name must be at least 2 characters").max(100, "Last name must be at most 100 characters").optional(),
  avatar: z.string().optional(),
  aadharCardImageUrl: z.string().optional(),
});