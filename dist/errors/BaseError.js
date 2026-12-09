"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseError = void 0;
class BaseError extends Error {
    constructor(statusCode, code, publicMessage, options) {
        super(publicMessage, options);
        this.statusCode = statusCode;
        this.code = code;
        this.publicMessage = publicMessage;
        this.name = new.target.name;
    }
}
exports.BaseError = BaseError;
