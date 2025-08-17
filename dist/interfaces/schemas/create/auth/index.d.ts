import { z } from 'zod';
export declare const userSchema: z.ZodObject<{
    email: z.ZodPipe<z.ZodString, z.ZodTransform<string, string>>;
    password: z.ZodString;
}, z.core.$strip>;
export declare const extendedUserSchema: z.ZodObject<{
    email: z.ZodPipe<z.ZodString, z.ZodTransform<string, string>>;
    password: z.ZodString;
    fullName: z.ZodString;
    dob: z.ZodString;
    phoneNumber: z.ZodString;
    userType: z.ZodOptional<z.ZodEnum<{
        USER: "USER";
        COACH: "COACH";
        MODERATOR: "MODERATOR";
        ADMIN: "ADMIN";
    }>>;
}, z.core.$strip>;
//# sourceMappingURL=index.d.ts.map