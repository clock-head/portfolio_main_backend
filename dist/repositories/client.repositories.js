"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUsersByAdminId = void 0;
const user_model_1 = require("../models/user.model");
const getUsersByAdminId = async (adminId) => {
    const payload = { users: [], errorCode: null };
    if (!adminId) {
        payload.errorCode = 404;
        return payload;
    }
    const users = await user_model_1.User.findAll({
        where: { adminId: adminId },
    });
    if (users.length === 0) {
        payload.errorCode = 401;
        return payload;
    }
    payload.users = users;
    return payload;
};
exports.getUsersByAdminId = getUsersByAdminId;
