"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.releaseCheckoutHold = exports.resolvePaidCheckout = void 0;
const models_1 = require("../models");
const sequelize_1 = require("sequelize");
const resolvePaidCheckout = async (event) => {
    const session = event.data.object;
    const consultationId = Number(session.metadata?.consultationId);
    const userId = Number(session.metadata?.userId);
    if (!consultationId || !userId) {
        throw new Error('consultation id and user id mismatch.');
    }
    if (session.payment_status !== 'paid') {
        throw new Error('session payment status mismatch.');
    }
    const result = await models_1.sequelize.transaction(async (transaction) => {
        const consultation = await models_1.Consultation.findByPk(consultationId, {
            transaction,
            lock: transaction.LOCK.UPDATE,
        });
        if (!consultation)
            return 'consultation_not_found';
        const checkoutAttempt = await models_1.CheckoutAttempt.findOne({
            where: {
                consultationId: consultation.consultation_id,
                stripeCheckoutSessionId: session.id,
            },
        });
        if (!checkoutAttempt)
            return 'checkout_attempt_not_found';
        const timeslot = await models_1.Timeslot.findByPk(consultation.timeslotId, {
            transaction,
            lock: transaction.LOCK.UPDATE,
        });
        if (!timeslot)
            return 'timeslot_not_found';
        const conflictingConfirmedConsultation = await models_1.Consultation.findOne({
            where: {
                timeslotId: consultation.timeslotId,
                consultation_id: { [sequelize_1.Op.ne]: consultationId },
                resolutionStatus: 'confirmed',
            },
            transaction,
            lock: transaction.LOCK.UPDATE,
        });
        if (conflictingConfirmedConsultation) {
            return 'timeslot already confirmed';
        }
        await models_1.Consultation.update({
            resolutionStatus: 'superseded',
        }, {
            where: {
                timeslotId: consultation.timeslotId,
                consultation_id: {
                    [sequelize_1.Op.ne]: consultation.consultation_id,
                },
                resolutionStatus: 'pending',
            },
            transaction,
        });
        if (consultation.userId !== userId)
            return 'user ID mismatch.';
        if (session.amount_total !== checkoutAttempt.amount ||
            session.currency?.toLowerCase() !== checkoutAttempt.currency.toLowerCase()) {
            return 'payment_terms_mismatch';
        }
        if (consultation.resolutionStatus === 'confirmed' &&
            checkoutAttempt.paymentStatus === 'paid')
            return 'already_paid';
        consultation.resolutionStatus = 'confirmed';
        await consultation.save({ transaction });
        checkoutAttempt.paymentStatus = 'paid';
        await checkoutAttempt.save({ transaction });
        return 'paid';
    });
    if (result === 'timeslot already confirmed') {
        throw new Error('Timeslot has already been confirmed by another consultation.');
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
exports.resolvePaidCheckout = resolvePaidCheckout;
const releaseCheckoutHold = async (event) => {
    const session = event.data.object;
    const consultationId = Number(session.metadata?.consultationId);
    const userId = Number(session.metadata?.userId);
    if (!consultationId || !userId) {
        throw new Error('consultation id and user id mismatch.');
    }
    if (session.payment_status === 'paid') {
        throw new Error('session payment status mismatch.');
    }
    const result = await models_1.sequelize.transaction(async (transaction) => {
        const consultation = await models_1.Consultation.findByPk(consultationId, {
            transaction,
            lock: transaction.LOCK.UPDATE,
        });
        if (!consultation)
            return 'consultation_not_found';
        const timeslot = await models_1.Timeslot.findByPk(consultation.timeslotId, {
            transaction,
            lock: transaction.LOCK.UPDATE,
        });
        if (!timeslot)
            return 'timeslot_not_found';
        if (timeslot.blocked === false)
            return 'timeslot_already_released.';
        timeslot.blocked = false;
        await timeslot.save({ transaction });
        return 'timeslot_released';
    });
    if (result === 'consultation_not_found' || result === 'timeslot_not_found') {
        throw new Error('corresponding resource not found.');
    }
};
exports.releaseCheckoutHold = releaseCheckoutHold;
function assertNever(value) {
    throw new Error(`Unexpected value: ${value}`);
}
// function describeCheckoutSession(session: StripeCheckoutSessionEvent): string {}
