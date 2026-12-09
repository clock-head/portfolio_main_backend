import { CheckoutAttempt } from '../models/checkout_attempts.model';
import { Consultation } from '../models/consultation.model';
import { Transaction } from 'sequelize';

export const findExactOrCreateNewCheckoutAttempt = async (
  consultation: Consultation,
  requestKey: string,
  transaction: Transaction,
): Promise<
  [checkoutAttempt: CheckoutAttempt, wasCreated: boolean]
> => {
  const exactAttempt = await CheckoutAttempt.findOne({
    where: {
      consultationId: consultation.consultation_id,
      requestKey,
    },
    transaction,
    lock: transaction.LOCK.UPDATE,
  });

  let checkoutAttempt: CheckoutAttempt;
  let wasCreated = false;

  if (exactAttempt) {
    checkoutAttempt = exactAttempt;
  } else {
    const pendingAttempt = await CheckoutAttempt.findOne({
      where: {
        consultationId: consultation.consultation_id,
        bookingOutcome: 'pending',
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (pendingAttempt) {
      checkoutAttempt = pendingAttempt;
    } else {
      checkoutAttempt = await CheckoutAttempt.create(
        {
          consultationId: consultation.consultation_id,
          requestKey,
          stripeCheckoutSessionId: null,
          amount: consultation.chargeAmount,
          currency: 'AUD',
          paymentStatus: 'unpaid',
          bookingOutcome: 'pending',
        },
        { transaction },
      );

      wasCreated = true;
    }
  }

  return [checkoutAttempt, wasCreated];
};
