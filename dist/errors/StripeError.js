"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StripeError = void 0;
const BaseError_1 = require("./BaseError");
class StripeError extends BaseError_1.BaseError {
    static invalidWebhook(cause) {
        return new StripeError(400, 'INVALID_STRIPE_WEBHOOK', 'Invalid Stripe webhook', { cause });
    }
    static checkoutFailed(cause) {
        return new StripeError(500, 'STRIPE_CHECKOUT_FAILED', 'Unable to start checkout', { cause });
    }
}
exports.StripeError = StripeError;
