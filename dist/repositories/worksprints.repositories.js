"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const worksprint_model_1 = require("../models/worksprint.model");
// const { WorkSprint } = require('../models');
const { WorkSprintPayload, WorkSprintCreationAttributes, } = require('../types/WorkSprint');
async function getWorksprintsForDate(date) {
    return worksprint_model_1.WorkSprint.findAll({
        where: { sprintDate: date },
    });
}
async function getActiveWorksprintForDateTime(date, time) {
    return worksprint_model_1.WorkSprint.findOne({
        where: {
            sprintDate: date,
            sprintStartTime: { [sequelize_1.Op.lte]: time },
            sprintEndTime: { [sequelize_1.Op.gt]: time },
        },
        order: [['sprintStartTime', 'DESC']],
    });
}
async function createNewWorksprint(worksprintData) {
    return worksprint_model_1.WorkSprint.create(worksprintData);
}
module.exports = {
    getWorksprintsForDate,
    getActiveWorksprintForDateTime,
    createNewWorksprint,
};
