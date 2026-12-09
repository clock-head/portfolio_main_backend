import type Stripe from 'stripe';

export type StripeCheckoutSessionEvent =
  | {
      type: 'checkout.session.completed';
      data: {
        object: {
          id: string;
          payment_status: 'paid' | 'unpaid' | 'no_payment_required';
          amount_total: number;
          currency: string;
          metadata: {
            consultationId: string;
            userId: string;
          };
        };
      };
    }
  | {
      type: 'checkout.session.async_payment_succeeded';
      data: {
        object: {
          id: string;
          payment_status: 'paid';
          amount_total: number;
          currency: string;
          metadata: {
            consultationId: string;
            userId: string;
          };
        };
      };
    }
  | {
      type: 'checkout.session.async_payment_failed';
      data: {
        object: {
          id: string;
          payment_status: 'unpaid';

          metadata: {
            consultationId: string;
            userId: string;
          };
        };
      };
    }
  | {
      type: 'checkout.session.expired';
      data: {
        object: {
          id: string;
          payment_status: 'unpaid';
          metadata: {
            consultationId: string;
            userId: string;
          };
        };
      };
    };

export class StripeWebhookErrors extends Error {
  statusCode: number;
  code: string;

  constructor(message: string, statusCode: number, code: string) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}
