"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const models_1 = require("../models");
module.exports = {
    getCurrentAdminUser: async (req, res) => {
        try {
            const rawToken = req.cookies?.session_token;
            if (!rawToken)
                return res.status(401).json({ message: 'No session token found.' });
            const tokenHash = crypto
                .createHash('sha256')
                .update(rawToken)
                .digest('hex');
            const session = await models_1.Session.findOne({ where: { tokenHash } });
            if (!session || new Date() > session.expiresAt) {
                return res.status(401).json({ message: 'Session expired or invalid.' });
            }
            const user = await models_1.User.findByPk(session.user_id, {
                attributes: ['user_id', 'email', 'is_admin'],
            });
            if (!user) {
                return res.status(404).json({ message: 'User not found.' });
            }
            if (!user.isAdmin) {
                return res.status(401).json({
                    message: 'user is unauthorized to access the admin dashboard.',
                });
            }
            return res.status(200).json({ user });
        }
        catch (err) {
            return res.status(500).json({ message: `Internal server error ${err}.` });
        }
    },
};
