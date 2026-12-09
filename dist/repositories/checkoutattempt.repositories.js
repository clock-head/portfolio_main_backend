"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.findExactOrCreateNewCheckoutAttempt = void 0;
const checkout_attempts_model_1 = require("../models/checkout_attempts.model");
const findExactOrCreateNewCheckoutAttempt = async (consultation, requestKey, transaction) => {
    const exactAttempt = await checkout_attempts_model_1.CheckoutAttempt.findOne({
        where: {
            consultationId: consultation.consultation_id,
            requestKey,
        },
        transaction,
        lock: transaction.LOCK.UPDATE,
    });
    let checkoutAttempt;
    let wasCreated = false;
    if (exactAttempt) {
        checkoutAttempt = exactAttempt;
    }
    else {
        const pendingAttempt = await checkout_attempts_model_1.CheckoutAttempt.findOne({
            where: {
                consultationId: consultation.consultation_id,
                bookingOutcome: 'pending',
            },
            transaction,
            lock: transaction.LOCK.UPDATE,
        });
        if (pendingAttempt) {
            checkoutAttempt = pendingAttempt;
        }
        else {
            checkoutAttempt = await checkout_attempts_model_1.CheckoutAttempt.create({
                consultationId: consultation.consultation_id,
                requestKey,
                stripeCheckoutSessionId: null,
                amount: consultation.chargeAmount,
                currency: 'AUD',
                paymentStatus: 'unpaid',
                bookingOutcome: 'pending',
            }, { transaction });
            wasCreated = true;
        }
    }
    return [checkoutAttempt, wasCreated];
};
exports.findExactOrCreateNewCheckoutAttempt = findExactOrCreateNewCheckoutAttempt;
