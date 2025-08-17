import { sendEmail } from './email.service';
import logger from '../utils/logger';

export class EmailTemplatesService {
    /**
     * Send email verification OTP
     */
    static async sendVerificationEmail(email: string, otpCode: string): Promise<void> {
        try {
            const emailOptions = {
                to: email,
                subject: 'VaultIn - Email Verification Code'
            };

            const html = this.getVerificationEmailTemplate(otpCode);
            await sendEmail(emailOptions, html);
            
            logger.info(`Verification email sent to ${email}`);
        } catch (error) {
            logger.error(`Failed to send verification email to ${email}: ${error}`);
            throw error;
        }
    }

    /**
     * Send password reset OTP
     */
    static async sendPasswordResetEmail(email: string, otpCode: string): Promise<void> {
        try {
            const emailOptions = {
                to: email,
                subject: 'VaultIn - Password Reset Code'
            };

            const html = this.getPasswordResetEmailTemplate(otpCode);
            await sendEmail(emailOptions, html);
            
            logger.info(`Password reset email sent to ${email}`);
        } catch (error) {
            logger.error(`Failed to send password reset email to ${email}: ${error}`);
            throw error;
        }
    }

    /**
     * Send welcome email after verification
     */
    static async sendWelcomeEmail(email: string, firstName?: string): Promise<void> {
        try {
            const emailOptions = {
                to: email,
                subject: 'Welcome to VaultIn!'
            };

            const html = this.getWelcomeEmailTemplate(firstName);
            await sendEmail(emailOptions, html);
            
            logger.info(`Welcome email sent to ${email}`);
        } catch (error) {
            logger.error(`Failed to send welcome email to ${email}: ${error}`);
            // Don't throw error for welcome email as it's not critical
        }
    }

    /**
     * Email verification template
     */
    private static getVerificationEmailTemplate(otpCode: string): string {
        return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Email Verification</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background-color: #4f46e5; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
                .content { background-color: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
                .otp-code { background-color: #4f46e5; color: white; font-size: 32px; font-weight: bold; padding: 15px; text-align: center; border-radius: 8px; margin: 20px 0; letter-spacing: 8px; }
                .footer { text-align: center; margin-top: 20px; color: #6b7280; font-size: 14px; }
                .warning { background-color: #fef3cd; border: 1px solid #facc15; padding: 15px; border-radius: 8px; margin: 20px 0; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>VaultIn</h1>
                    <h2>Email Verification</h2>
                </div>
                <div class="content">
                    <h3>Welcome to VaultIn!</h3>
                    <p>Thank you for signing up. To complete your registration, please verify your email address using the code below:</p>
                    
                    <div class="otp-code">${otpCode}</div>
                    
                    <p>This verification code will expire in <strong>10 minutes</strong>.</p>
                    
                    <div class="warning">
                        <strong>Security Notice:</strong> Never share this code with anyone. VaultIn staff will never ask for your verification code.
                    </div>
                    
                    <p>If you didn't create an account with VaultIn, please ignore this email.</p>
                </div>
                <div class="footer">
                    <p>&copy; 2024 VaultIn. All rights reserved.</p>
                    <p>This is an automated message, please do not reply to this email.</p>
                </div>
            </div>
        </body>
        </html>
        `;
    }

    /**
     * Password reset email template
     */
    private static getPasswordResetEmailTemplate(otpCode: string): string {
        return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Password Reset</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background-color: #dc2626; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
                .content { background-color: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
                .otp-code { background-color: #dc2626; color: white; font-size: 32px; font-weight: bold; padding: 15px; text-align: center; border-radius: 8px; margin: 20px 0; letter-spacing: 8px; }
                .footer { text-align: center; margin-top: 20px; color: #6b7280; font-size: 14px; }
                .warning { background-color: #fef3cd; border: 1px solid #facc15; padding: 15px; border-radius: 8px; margin: 20px 0; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>VaultIn</h1>
                    <h2>Password Reset</h2>
                </div>
                <div class="content">
                    <h3>Password Reset Request</h3>
                    <p>We received a request to reset your password. Use the code below to proceed:</p>
                    
                    <div class="otp-code">${otpCode}</div>
                    
                    <p>This reset code will expire in <strong>10 minutes</strong>.</p>
                    
                    <div class="warning">
                        <strong>Security Notice:</strong> If you didn't request a password reset, please ignore this email and your password will remain unchanged.
                    </div>
                </div>
                <div class="footer">
                    <p>&copy; 2024 VaultIn. All rights reserved.</p>
                    <p>This is an automated message, please do not reply to this email.</p>
                </div>
            </div>
        </body>
        </html>
        `;
    }

    /**
     * Welcome email template
     */
    private static getWelcomeEmailTemplate(firstName?: string): string {
        const greeting = firstName ? `Hi ${firstName}` : 'Hello';
        
        return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Welcome to VaultIn</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background-color: #10b981; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
                .content { background-color: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
                .footer { text-align: center; margin-top: 20px; color: #6b7280; font-size: 14px; }
                .features { background-color: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
                .feature-item { margin: 15px 0; padding: 10px 0; border-bottom: 1px solid #e5e7eb; }
                .feature-item:last-child { border-bottom: none; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>VaultIn</h1>
                    <h2>Welcome to the Platform!</h2>
                </div>
                <div class="content">
                    <h3>${greeting}!</h3>
                    <p>Your email has been successfully verified and your VaultIn account is now active!</p>
                    
                    <div class="features">
                        <h4>What you can do now:</h4>
                        <div class="feature-item">
                            <strong>🛍️ Browse Content:</strong> Explore and purchase digital content from verified sellers
                        </div>
                        <div class="feature-item">
                            <strong>💼 Become a Seller:</strong> Upload and sell your own digital content
                        </div>
                        <div class="feature-item">
                            <strong>🔒 Secure Transactions:</strong> Enjoy safe and secure payment processing
                        </div>
                        <div class="feature-item">
                            <strong>📱 Easy Access:</strong> Access your content anytime, anywhere
                        </div>
                    </div>
                    
                    <p>Ready to get started? Log in to your account and explore what VaultIn has to offer!</p>
                    
                    <p>If you have any questions, our support team is here to help.</p>
                </div>
                <div class="footer">
                    <p>&copy; 2024 VaultIn. All rights reserved.</p>
                    <p>This is an automated message, please do not reply to this email.</p>
                </div>
            </div>
        </body>
        </html>
        `;
    }
}
