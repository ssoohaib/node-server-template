"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.extendedUserSchema = exports.userSchema = void 0;
const zod_1 = require("zod");
// Simplified user schema for signup
exports.userSchema = zod_1.z.object({
    email: zod_1.z.string().email("Invalid email address").transform(email => email.toLowerCase()),
    password: zod_1.z.string().min(8, "Password must be at least 8 characters")
        .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
        .regex(/[a-z]/, "Password must contain at least one lowercase letter")
        .regex(/[0-9]/, "Password must contain at least one number"),
});
// Extended user schema for complete user creation
exports.extendedUserSchema = exports.userSchema.extend({
    fullName: zod_1.z.string().min(2, "Full name must be at least 2 characters").max(100, "Full name must be at most 100 characters"),
    dob: zod_1.z.string().refine(val => !isNaN(Date.parse(val)), { message: "Invalid date of birth" }),
    phoneNumber: zod_1.z.string().min(7, "Phone number must be at least 7 digits").max(20, "Phone number must be at most 20 digits"),
    userType: zod_1.z.enum(["USER", "COACH", "MODERATOR", "ADMIN"]).optional()
});
//# sourceMappingURL=index.js.map