"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const client_repositories_1 = require("../repositories/client.repositories");
module.exports = {
    getConsultationsByClientId: async (req, res) => {
        try {
        }
        catch (error) {
            console.error('[Get Consultations By Client Error]', error);
            return res.status(500).json({ message: 'Internal server error.' });
        }
    },
    getClientsByConsultantId: async (req, res) => {
        try {
            const { consultantId } = req.query;
            if (!consultantId) {
                return res.status(400).json({
                    message: 'Consultant ID is required.',
                });
            }
            const clients = await (0, client_repositories_1.getClientsByConsultantId)(consultantId);
            return res.status(200).json({ clients });
        }
        catch (error) {
            console.error('[Get Clients By Consultant Error]', error);
            return res.status(500).json({ message: 'Internal server error.' });
        }
    },
};
