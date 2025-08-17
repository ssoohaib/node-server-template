"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class NotFoundException extends Error {
    statusCode;
    constructor(message) {
        super(message);
        this.name = "NotFoundException";
        this.statusCode = 404;
    }
}
exports.default = NotFoundException;
//# sourceMappingURL=NotFoundException.js.map