export interface CheckoutAttemptPayload {
  checkout_attempt_id?: number;
  consultationId: number;
  stripeCheckoutSessionId: string | null;
  requestKey?: string;
  amount: number;
  currency: 'USD' | 'AUD' | 'GBP';
  paymentStatus: 'paid' | 'unpaid' | 'no_payment_required';
  bookingOutcome: 'secured' | 'pending';
}

export interface CheckoutAttemptCreationAttributes {
  checkout_attempt_id?: number;
  consultationId?: number;
  stripeCheckoutSessionId: string | null;
  requestKey?: string;
  amount: number;
  currency: 'USD' | 'AUD' | 'GBP';
  paymentStatus: 'paid' | 'unpaid' | 'no_payment_required';
  bookingOutcome: 'secured' | 'pending';
}
