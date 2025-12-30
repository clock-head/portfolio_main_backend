"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getClientsByConsultantId = getClientsByConsultantId;
const user_model_1 = require("../models/user.model");
async function getClientsByConsultantId(consultantId) {
    const clients = await user_model_1.User.findAll({
        where: { consultantId: consultantId },
    });
    if (!clients) {
        throw new Error('No clients found for the given consultant ID.');
    }
    return clients;
}
