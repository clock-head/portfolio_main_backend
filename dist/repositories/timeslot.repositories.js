"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const timeslot_model_1 = require("../models/timeslot.model");
async function createNewTimeslot(timeslot, transaction) {
    return timeslot_model_1.Timeslot.create(timeslot, { transaction });
}
async function findTimeslotById(timeslotId, transaction) {
    return timeslot_model_1.Timeslot.findByPk(timeslotId, { transaction });
}
async function findBlockedTimeslotsByDate(date, transaction) {
    return await timeslot_model_1.Timeslot.findAll({
        where: {
            selectedDate: date,
            blocked: true,
        },
        order: [['startTime', 'ASC']],
        transaction,
    });
}
async function findOrCreateTimeslot(timeslot, transaction) {
    const [record] = await timeslot_model_1.Timeslot.findOrCreate({
        where: {
            selectedDate: timeslot.selectedDate,
            startTime: timeslot.startTime,
            endTime: timeslot.endTime,
        },
        defaults: {
            ...timeslot,
            blocked: timeslot.blocked ?? false,
        },
        transaction,
    });
    return record;
}
module.exports = {
    createNewTimeslot,
    findOrCreateTimeslot,
    findBlockedTimeslotsByDate,
    findTimeslotById,
};
