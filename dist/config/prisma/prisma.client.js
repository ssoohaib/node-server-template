"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const logger_1 = __importDefault(require("../../utils/logger"));
// We are disabling the eslint rule here for a specific purpose. DO NOT REMOVE
// eslint-disable-next-line prefer-const
let prisma = new client_1.PrismaClient();
// Make a query to the database to check if the connection is successful
// This will trigger an info log in the console
prisma.$connect()
    .then(() => {
    logger_1.default.info("Connected to the database");
})
    .catch((error) => {
    logger_1.default.error("Error connecting to the database: ", error);
});
exports.default = prisma;
//# sourceMappingURL=prisma.client.js.map