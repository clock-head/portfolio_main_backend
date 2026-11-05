import { Request, Response } from 'express';
import { CustomRequest } from 'src/types/User';
import { Consultation, sequelize } from '../models';
import Stripe from 'stripe';
import dotenv from 'dotenv';

dotenv.config();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-06-30.basil',
});

const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET!;

module.exports = {
  callWebhook: async (req: Request, res: Response) => {
    const sig = req.headers['stripe-signature'];

    if (typeof sig !== 'string' || !endpointSecret) {
      return res
        .status(400)
        .json({ message: 'Invalid webhook configuration.' });
    }

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
    } catch (error) {
      console.error('[Webhook Error]', error);
      return res.status(400).send(`Webhook Error: ${(error as Error).message}`);
    }

    if (event.type !== 'checkout.session.completed') {
      return res.status(200).json({ received: true });
    }

    const session = event.data.object as Stripe.Checkout.Session;
    const consultationId = Number(session.metadata?.consultationId);
    const metadataUserId = Number(session.metadata?.userId);

    if (
      session.payment_status !== 'paid' ||
      !Number.isInteger(consultationId) ||
      !Number.isInteger(metadataUserId)
    ) {
      return res.status(400).json({ message: 'Invalid checkout session.' });
    }

    try {
      const result = await sequelize.transaction(async (transaction) => {
        const consultation = await Consultation.findByPk(consultationId, {
          transaction,
          lock: transaction.LOCK.UPDATE,
        });

        if (!consultation) return 'not_found' as const;

        if (
          consultation.userId !== metadataUserId ||
          session.currency?.toLowerCase() !== 'usd' ||
          session.amount_total !== consultation.chargeAmount
        ) {
          return 'mismatch' as const;
        }

        // Stripe may deliver the same event more than once.
        if (consultation.resolutionStatus === 'confirmed')
          return 'already_paid' as const;

        return 'paid' as const;
      });

      if (result === 'not_found') {
        return res.status(404).json({ message: 'Consultation not found.' });
      }

      if (result === 'mismatch') {
        console.error('[Stripe Webhook] Checkout data did not match booking.');
        return res.status(400).json({ message: 'Checkout data mismatch.' });
      }

      return res.status(200).json({ received: true });
    } catch (error) {
      console.error('[Stripe Webhook Processing Error]', error);
      return res.status(500).json({ message: 'Webhook processing failed.' });
    }
  },

  createCheckoutSession: async (req: CustomRequest, res: Response) => {
    const user = req.user;
    const { consultationId } = req.body;

    if (!user) {
      return res.status(401).json({ message: 'Authentication required.' });
    }

    if (!Number.isInteger(consultationId)) {
      return res.status(400).json({ message: 'Invalid consultation ID.' });
    }

    try {
      const consultation = await Consultation.findByPk(consultationId);
      if (!consultation)
        return res.status(404).json({ message: 'Consultation not found.' });

      if (consultation.userId !== user.user_id) {
        return res.status(403).json({ message: 'Consultation access denied.' });
      }

      if (consultation.resolutionStatus === 'confirmed') {
        return res
          .status(409)
          .json({ message: 'Consultation is already paid.' });
      }

      if (
        !Number.isInteger(consultation.chargeAmount) ||
        consultation.chargeAmount <= 0
      ) {
        return res.status(422).json({ message: 'Invalid consultation price.' });
      }

      const session = await stripe.checkout.sessions.create(
        {
          mode: 'payment',
          payment_method_types: ['card'],
          line_items: [
            {
              price_data: {
                currency: 'usd',
                product_data: {
                  name: 'Consultation Booking',
                },
                unit_amount: consultation.chargeAmount,
              },
              quantity: 1,
            },
          ],
          customer_email: user.email,
          success_url: `${process.env.FRONTEND_DOMAIN}/payment-status?status=success&consultationId=${consultationId}`,
          cancel_url: `${process.env.FRONTEND_DOMAIN}/payment-status?status=failure`,
          metadata: {
            consultationId: String(consultation.consultation_id),
            userId: String(user.user_id),
          },
        },
        {
          idempotencyKey: `consultation-checkout-${consultation.consultation_id}`,
        },
      );

      // console.log('[Stripe] Checkout session created:', session);

      return res.status(200).json({ checkoutUrl: session.url });
    } catch (error) {
      console.error('[Stripe Checkout Error]', error);
      return res.status(500).json({ message: 'Stripe Internal Server Error.' });
    }
  },
};
