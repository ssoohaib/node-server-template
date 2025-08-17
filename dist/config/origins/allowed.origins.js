"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.allowedOrigins = void 0;
const env_1 = __importDefault(require("../env"));
exports.allowedOrigins = [
    `http://localhost:${env_1.default.PORT}`,
    'https://example.com',
];
//# sourceMappingURL=allowed.origins.js.map