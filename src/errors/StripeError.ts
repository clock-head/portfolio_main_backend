import { BaseError } from './BaseError';

export class StripeError extends BaseError {
  static invalidWebhook(cause?: unknown): StripeError {
    return new StripeError(
      400,
      'INVALID_STRIPE_WEBHOOK',
      'Invalid Stripe webhook',
      { cause },
    );
  }

  static checkoutFailed(cause: unknown): StripeError {
    return new StripeError(
      500,
      'STRIPE_CHECKOUT_FAILED',
      'Unable to start checkout',
      { cause },
    );
  }
}
