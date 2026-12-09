import Stripe from 'stripe';
import type { StripeCheckoutSessionEvent } from '../types/Stripe';
import { Consultation, Timeslot, CheckoutAttempt, sequelize } from '../models';
import { Op } from 'sequelize';

export const resolvePaidCheckout = async (event: Stripe.Event) => {
  const session = event.data.object as Stripe.Checkout.Session;

  const consultationId = Number(session.metadata?.consultationId);
  const userId = Number(session.metadata?.userId);

  if (!consultationId || !userId) {
    throw new Error('consultation id and user id mismatch.');
  }

  if (session.payment_status !== 'paid') {
    throw new Error('session payment status mismatch.');
  }

  const result = await sequelize.transaction(async (transaction) => {
    const consultation = await Consultation.findByPk(consultationId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!consultation) return 'consultation_not_found' as const;

    const checkoutAttempt = await CheckoutAttempt.findOne({
      where: {
        consultationId: consultation.consultation_id,
        stripeCheckoutSessionId: session.id,
      },
    });

    if (!checkoutAttempt) return 'checkout_attempt_not_found' as const;

    const timeslot = await Timeslot.findByPk(consultation.timeslotId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!timeslot) return 'timeslot_not_found' as const;

    const conflictingConfirmedConsultation = await Consultation.findOne({
      where: {
        timeslotId: consultation.timeslotId,
        consultation_id: { [Op.ne]: consultationId },
        resolutionStatus: 'confirmed',
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (conflictingConfirmedConsultation) {
      return 'timeslot already confirmed' as const;
    }

    await Consultation.update(
      {
        resolutionStatus: 'superseded',
      },
      {
        where: {
          timeslotId: consultation.timeslotId,
          consultation_id: {
            [Op.ne]: consultation.consultation_id,
          },
          resolutionStatus: 'pending',
        },
        transaction,
      },
    );

    if (consultation.userId !== userId) return 'user ID mismatch.' as const;

    if (
      session.amount_total !== checkoutAttempt.amount ||
      session.currency?.toLowerCase() !== checkoutAttempt.currency.toLowerCase()
    ) {
      return 'payment_terms_mismatch' as const;
    }

    if (
      consultation.resolutionStatus === 'confirmed' &&
      checkoutAttempt.paymentStatus === 'paid'
    )
      return 'already_paid' as const;

    consultation.resolutionStatus = 'confirmed';
    await consultation.save({ transaction });
    checkoutAttempt.paymentStatus = 'paid';
    await checkoutAttempt.save({ transaction });

    return 'paid' as const;
  });

  if (result === 'timeslot already confirmed') {
    throw new Error(
      'Timeslot has already been confirmed by another consultation.',
    );
  }

  if (result === 'consultation_not_found') {
    throw new Error('resource not found.');
  }

  if (result === 'checkout_attempt_not_found') {
    throw new Error('checkout attempt not found.');
  }

  if (result === 'timeslot_not_found') {
    throw new Error('timeslot not found.');
  }

  if (result === 'user ID mismatch.') {
    throw new Error('user ID mismatch');
  }

  if (result === 'payment_terms_mismatch') {
    throw new Error('currency and charge amount mismatch.');
  }
};

export const releaseCheckoutHold = async (event: Stripe.Event) => {
  const session = event.data.object as Stripe.Checkout.Session;

  const consultationId = Number(session.metadata?.consultationId);
  const userId = Number(session.metadata?.userId);

  if (!consultationId || !userId) {
    throw new Error('consultation id and user id mismatch.');
  }

  if (session.payment_status === 'paid') {
    throw new Error('session payment status mismatch.');
  }

  const result = await sequelize.transaction(async (transaction) => {
    const consultation = await Consultation.findByPk(consultationId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!consultation) return 'consultation_not_found' as const;

    const timeslot = await Timeslot.findByPk(consultation.timeslotId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!timeslot) return 'timeslot_not_found' as const;

    if (timeslot.blocked === false) return 'timeslot_already_released.';

    timeslot.blocked = false;
    await timeslot.save({ transaction });

    return 'timeslot_released';
  });

  if (result === 'consultation_not_found' || result === 'timeslot_not_found') {
    throw new Error('corresponding resource not found.');
  }
};

function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${value}`);
}

// function describeCheckoutSession(session: StripeCheckoutSessionEvent): string {}
