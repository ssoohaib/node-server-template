"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getEmailConfig = void 0;
const getEmailConfig = () => ({
    service: process.env.EMAIL_SERVICE || 'gmail',
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT || '587'),
    secure: process.env.EMAIL_SECURE === 'true',
    auth: {
        user: process.env.EMAIL_USER || '',
        pass: process.env.EMAIL_PASSWORD || '',
    },
    from: process.env.EMAIL_FROM || '"VaultIn" <no-reply@myfightspace.com>',
});
exports.getEmailConfig = getEmailConfig;
//# sourceMappingURL=email.js.map