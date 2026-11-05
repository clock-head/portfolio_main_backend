"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const bcrypt = require('bcrypt');
const crypto = require('crypto');
module.exports = {
    getAdminSession: async (req, res) => {
        if (!req.user) {
            return 404;
        }
        const user = req.user;
        return res.status(200).json({
            message: 'Admin session valid',
            user: {
                user_id: 'Admin session valid',
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                is_admin: true,
            },
        });
    },
};
