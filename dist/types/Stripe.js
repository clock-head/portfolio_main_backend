"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StripeWebhookErrors = void 0;
class StripeWebhookErrors extends Error {
    constructor(message, statusCode, code) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
    }
}
exports.StripeWebhookErrors = StripeWebhookErrors;
