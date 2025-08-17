interface EmailOptions {
    to: string;
    subject: string;
}
export declare function sendEmail(options: EmailOptions, html: string): Promise<import("nodemailer/lib/smtp-transport").SentMessageInfo>;
/**
 * Send verification email with OTP
 */
export declare function sendVerificationEmail(email: string, otpCode: string): Promise<void>;
/**
 * Send password reset email
 */
export declare function sendPasswordResetEmail(email: string, resetToken: string): Promise<void>;
export {};
//# sourceMappingURL=email.service.d.ts.map