"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { Op } = require('sequelize');
const models_1 = require("../models");
const { findOrCreateTimeslot } = require('./timeslot.repositories');
const timeslotInclude = {
    model: models_1.Timeslot,
    as: 'timeslot',
};
// Get recent consultations for a user
async function getConsultationByPk(consultationId) {
    return models_1.Consultation.findByPk(consultationId, {
        include: [timeslotInclude],
    });
}
// used for consultation check.
async function getRecentConsultations(userId, limit = 2) {
    const oneMonthAgo = new Date();
    oneMonthAgo.setDate(oneMonthAgo.getDate() - 30);
    return models_1.Consultation.findAll({
        where: {
            userId: userId,
            createdAt: {
                [Op.gte]: oneMonthAgo,
            },
        },
        order: [['createdAt', 'DESC']],
        limit,
    });
}
// 💡 Get active consultation (pending or confirmed)
async function getActiveConsultation(userId) {
    return models_1.Consultation.findOne({
        where: {
            userId,
            resolutionStatus: { [Op.in]: ['pending', 'confirmed'] },
        },
        include: [timeslotInclude],
    });
}
async function getActiveConsultations() {
    return models_1.Consultation.findAll({
        where: {
            resolutionStatus: { [Op.in]: ['pending', 'confirmed'] },
        },
        include: [timeslotInclude],
        order: [
            [{ model: models_1.Timeslot, as: 'timeslot' }, 'selectedDate', 'ASC'],
            [{ model: models_1.Timeslot, as: 'timeslot' }, 'startTime', 'ASC'],
        ],
    });
}
async function getAttendedConsultations(userId, timeFrameInDays, limit = 2) {
    const xDaysAgo = new Date();
    xDaysAgo.setDate(xDaysAgo.getDate() - timeFrameInDays);
    return require('../models/consultation.model').Consultation.findAll({
        where: {
            userId,
            resolutionStatus: { [Op.in]: ['open', 'resolved'] },
            createdAt: {
                [Op.gte]: xDaysAgo,
            },
        },
        order: [['createdAt', 'DESC']],
        limit,
    });
}
async function getUserConsultations(userId) {
    return models_1.Consultation.findAll({
        where: {
            userId,
            resolutionStatus: {
                [Op.in]: ['pending', 'confirmed', 'cancelled', 'open', 'resolved'],
            },
        },
        include: [timeslotInclude],
    });
}
//  Create a new consultation
async function createNewConsultation(consultationData, timeslotData, expiredConsultation) {
    return models_1.sequelize.transaction(async (transaction) => {
        if (expiredConsultation) {
            const [updated] = await models_1.Consultation.update({ resolutionStatus: 'expired' }, {
                where: {
                    consultation_id: expiredConsultation.consultation_id,
                    userId: consultationData.userId,
                    timeslotId: expiredConsultation.timeslotId,
                    resolutionStatus: expiredConsultation.resolutionStatus,
                },
                transaction,
            });
            if (updated === 0)
                return null;
        }
        const timeslot = await findOrCreateTimeslot(timeslotData, transaction);
        if (timeslot.blocked) {
            throw new Error('The selected timeslot is no longer available.');
        }
        return models_1.Consultation.create({
            ...consultationData,
            timeslotId: timeslot.timeslot_id,
        }, { transaction });
    });
}
async function synchronizeTimeslotBlockedState(timeslotId, transaction) {
    const confirmedConsultationCount = await models_1.Consultation.count({
        where: {
            timeslotId,
            resolutionStatus: 'confirmed',
        },
        transaction,
    });
    await models_1.Timeslot.update({ blocked: confirmedConsultationCount > 0 }, {
        where: { timeslot_id: timeslotId },
        transaction,
    });
}
async function updateConsultationStatus(consultationId, status) {
    return models_1.sequelize.transaction(async (transaction) => {
        const consultation = await models_1.Consultation.findByPk(consultationId, {
            transaction,
            lock: transaction.LOCK.UPDATE,
        });
        if (!consultation) {
            return null;
        }
        consultation.resolutionStatus = status;
        await consultation.save({ transaction });
        await synchronizeTimeslotBlockedState(consultation.timeslotId, transaction);
        return consultation;
    });
}
async function rescheduleConsultation(consultation, newDate, newStartTime, newEndTime) {
    const timePattern = /^(?:[01]\d|2[0-3]):(?:00|30)(?::00)?$/;
    if (!timePattern.test(newStartTime) || !timePattern.test(newEndTime)) {
        throw new Error('Timeslots must begin and end on a half-hour boundary.');
    }
    const toMinutes = (time) => {
        const [hours, minutes] = time.split(':').map(Number);
        return hours * 60 + minutes;
    };
    if (toMinutes(newEndTime) - toMinutes(newStartTime) !== 30) {
        throw new Error('Timeslots must be exactly thirty minutes long.');
    }
    const timeslot = {
        selectedDate: newDate,
        startTime: newStartTime,
        endTime: newEndTime,
        blocked: consultation.resolutionStatus === 'confirmed',
    };
    return models_1.sequelize.transaction(async (transaction) => {
        const previousTimeslotId = consultation.timeslotId;
        const nextTimeslot = await findOrCreateTimeslot(timeslot, transaction);
        if (nextTimeslot.blocked &&
            nextTimeslot.timeslot_id !== previousTimeslotId) {
            throw new Error('The selected timeslot is no longer available.');
        }
        consultation.timeslotId = nextTimeslot.timeslot_id;
        // consultation.hasRescheduled = true;
        await consultation.save({ transaction });
        await synchronizeTimeslotBlockedState(previousTimeslotId, transaction);
        await synchronizeTimeslotBlockedState(nextTimeslot.timeslot_id, transaction);
        return consultation;
    });
}
module.exports = {
    getConsultationByPk,
    getRecentConsultations,
    getActiveConsultation,
    getActiveConsultations,
    getAttendedConsultations,
    getUserConsultations,
    rescheduleConsultation,
    createNewConsultation,
    updateConsultationStatus,
};
