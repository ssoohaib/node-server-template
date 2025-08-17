interface EmailConfig {
    service: string;
    host: string;
    port: number;
    secure: boolean;
    auth: {
        user: string;
        pass: string;
    };
    from: string;
}
export declare const getEmailConfig: () => EmailConfig;
export {};
//# sourceMappingURL=email.d.ts.map