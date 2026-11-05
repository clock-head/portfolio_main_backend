"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const models_1 = require("../models");
module.exports = {
    getActionItems: async (_req, res) => {
        try {
            const actionItems = await models_1.ActionItem.findAll({
                where: {
                    dueAt: {
                        [sequelize_1.Op.gt]: new Date(),
                    },
                },
                order: [
                    ['dueAt', 'ASC'],
                    ['action_item_id', 'ASC'],
                ],
            });
            if (actionItems.length === 0) {
                return res.status(404).json({ message: 'there are no action items.' });
            }
            return res.status(200).json({ actionItems });
        }
        catch (error) {
            console.error('[Get Future Action Items Error]', error);
            return res.status(500).json({ message: 'Internal server error.' });
        }
    },
};
