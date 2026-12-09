"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.stripe = void 0;
const models_1 = require("../models");
const checkoutattempt_repositories_1 = require("../repositories/checkoutattempt.repositories");
const stripeServices_1 = require("../services/stripeServices");
const StripeError_1 = require("../errors/StripeError");
const stripe_1 = __importDefault(require("stripe"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
exports.stripe = new stripe_1.default(process.env.STRIPE_SECRET_KEY, {
    apiVersion: '2025-06-30.basil',
});
const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;
const stripeController = {
    callConsultationWebhook: async (req, res) => {
        const sig = req.headers['stripe-signature'];
        if (typeof sig !== 'string') {
            throw StripeError_1.StripeError.invalidWebhook('signature not found.');
        }
        if (!endpointSecret) {
            throw new Error('Stripe webhook signing secret is missing.');
        }
        let event;
        try {
            event = exports.stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
        }
        catch (error) {
            if (error instanceof stripe_1.default.errors.StripeSignatureVerificationError ||
                error instanceof SyntaxError) {
                throw StripeError_1.StripeError.invalidWebhook(error);
            }
            throw error;
        }
        switch (event.type) {
            case 'checkout.session.completed':
                await (0, stripeServices_1.resolvePaidCheckout)(event);
                break;
            case 'checkout.session.expired':
                await (0, stripeServices_1.releaseCheckoutHold)(event);
                break;
        }
        return res.sendStatus(200);
    },
    createConsultationCheckoutSession: async (req, res) => {
        const user = req.user;
        const rawId = req.params.consultationId;
        const consultationId = Number(rawId);
        const requestKey = req.get('idempotency-key');
        if (!requestKey) {
            return res.status(400).json({ message: 'Missing Idempotency-Key.' });
        }
        if (!/^[1-9]\d*$/.test(rawId) || !Number.isSafeInteger(consultationId)) {
            return res.status(400).json({ message: 'Invalid consultation ID.' });
        }
        if (!user) {
            return res.status(401).json({ message: 'Authentication required.' });
        }
        try {
            const consultation = await models_1.Consultation.findByPk(Number(consultationId));
            if (!consultation)
                return res.status(404).json({ message: 'Consultation not found.' });
            if (consultation.resolutionStatus === 'superseded') {
                return res
                    .status(409)
                    .json({ message: 'Consultation has been superseded.' });
            }
            if (consultation.userId !== user.user_id) {
                return res.status(403).json({ message: 'Consultation access denied.' });
            }
            if (consultation.resolutionStatus === 'confirmed') {
                return res
                    .status(409)
                    .json({ message: 'Consultation is already paid.' });
            }
            if (!Number.isInteger(consultation.chargeAmount) ||
                consultation.chargeAmount <= 0) {
                return res.status(422).json({ message: 'Invalid consultation price.' });
            }
            const result = await models_1.sequelize.transaction(async (transaction) => {
                const timeslot = await models_1.Timeslot.findByPk(consultation.timeslotId, {
                    transaction,
                    lock: transaction.LOCK.UPDATE,
                });
                if (!timeslot)
                    return { outcome: 'not_found' };
                const [checkoutAttempt, wasCreated] = await (0, checkoutattempt_repositories_1.findExactOrCreateNewCheckoutAttempt)(consultation, requestKey, transaction);
                if (timeslot.blocked && !wasCreated) {
                    return {
                        outcome: 'retry_owned_hold',
                        checkoutAttempt,
                    };
                }
                if (timeslot.blocked)
                    return { outcome: 'unavailable' };
                await timeslot.update({ blocked: true }, { transaction });
                console.log('code ran up to this point.');
                return { outcome: 'claimed', checkoutAttempt };
            });
            // console.log(outcome);
            if (result.outcome === 'not_found') {
                return res.status(404).json({
                    message: 'Timeslot not found.',
                });
            }
            if (result.outcome === 'unavailable') {
                console.log('ran');
                console.log('consultation id:', consultationId);
                return res.status(409).json({
                    message: 'Timeslot is no longer available.',
                });
            }
            const checkoutAttempt = result.checkoutAttempt;
            console.log('continued to run:', consultationId);
            const session = await exports.stripe.checkout.sessions
                .create({
                mode: 'payment',
                line_items: [
                    {
                        price_data: {
                            currency: 'usd',
                            product_data: {
                                name: 'Consultation Booking',
                            },
                            unit_amount: checkoutAttempt.amount,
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
            }, {
                idempotencyKey: `consultation-checkout-${checkoutAttempt.checkout_attempt_id}`,
            })
                .catch((cause) => {
                throw StripeError_1.StripeError.checkoutFailed(cause);
            });
            console.log('called stripe checkout sessions.', consultation.consultation_id);
            checkoutAttempt.stripeCheckoutSessionId = session.id;
            await checkoutAttempt.save();
            // console.log('[Stripe] Checkout session created:', session);
            return res.status(200).json({ checkoutUrl: session.url });
        }
        catch (error) {
            console.error('[Stripe Checkout Error]', error);
            return res.status(500).json({ message: 'Stripe Internal Server Error.' });
        }
    },
};
exports.default = stripeController;
