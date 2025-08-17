"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendEmail = sendEmail;
exports.sendVerificationEmail = sendVerificationEmail;
exports.sendPasswordResetEmail = sendPasswordResetEmail;
const email_1 = require("../config/email/email");
const nodemailer_1 = __importDefault(require("nodemailer"));
const logger_1 = __importDefault(require("../utils/logger"));
const emailConfig = (0, email_1.getEmailConfig)();
const transporter = nodemailer_1.default.createTransport({
    service: emailConfig.service,
    host: emailConfig.host,
    port: emailConfig.port,
    secure: emailConfig.secure,
    auth: {
        user: emailConfig.auth.user,
        pass: emailConfig.auth.pass,
    },
});
async function sendEmail(options, html) {
    try {
        const mailOptions = {
            from: emailConfig.from,
            to: options.to,
            subject: options.subject,
            html,
        };
        const info = await transporter.sendMail(mailOptions);
        logger_1.default.info('Email sent successfully: %s', info.messageId);
        return info;
    }
    catch (error) {
        logger_1.default.error('Error sending email:', error);
        throw new Error('Failed to send email');
    }
}
/**
 * Send verification email with OTP
 */
async function sendVerificationEmail(email, otpCode) {
    const subject = "Verify Your Email - VaultIn";
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <title>Email Verification</title>
        <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #007bff; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 5px 5px; }
            .otp-code { background: #007bff; color: white; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>VaultIn</h1>
                <p>Email Verification</p>
            </div>
            <div class="content">
                <h2>Hello!</h2>
                <p>Thank you for signing up with VaultIn. To complete your registration, please use the verification code below:</p>
                
                <div class="otp-code">${otpCode}</div>
                
                <p><strong>Important:</strong></p>
                <ul>
                    <li>This code will expire in 10 minutes</li>
                    <li>If you didn't request this code, please ignore this email</li>
                    <li>For security reasons, never share this code with anyone</li>
                </ul>
                
                <p>If you have any questions, please contact our support team.</p>
                
                <p>Best regards,<br>The VaultIn Team</p>
            </div>
            <div class="footer">
                <p>&copy; 2024 VaultIn. All rights reserved.</p>
            </div>
        </div>
    </body>
    </html>
  `;
    await sendEmail({ to: email, subject }, html);
}
/**
 * Send password reset email
 */
async function sendPasswordResetEmail(email, resetToken) {
    const subject = "Reset Your Password - VaultIn";
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <title>Password Reset</title>
        <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #dc3545; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 5px 5px; }
            .button { display: inline-block; background: #dc3545; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>VaultIn</h1>
                <p>Password Reset Request</p>
            </div>
            <div class="content">
                <h2>Hello!</h2>
                <p>We received a request to reset your password. Click the button below to create a new password:</p>
                
                <a href="${resetUrl}" class="button">Reset Password</a>
                
                <p><strong>Important:</strong></p>
                <ul>
                    <li>This link will expire in 1 hour</li>
                    <li>If you didn't request this reset, please ignore this email</li>
                    <li>For security reasons, never share this link with anyone</li>
                </ul>
                
                <p>If the button doesn't work, copy and paste this link into your browser:</p>
                <p>${resetUrl}</p>
                
                <p>If you have any questions, please contact our support team.</p>
                
                <p>Best regards,<br>The VaultIn Team</p>
            </div>
            <div class="footer">
                <p>&copy; 2024 VaultIn. All rights reserved.</p>
            </div>
        </div>
    </body>
    </html>
  `;
    await sendEmail({ to: email, subject }, html);
}
//# sourceMappingURL=email.service.js.map