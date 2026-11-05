import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { ActionItem } from '../models';

module.exports = {
  getActionItems: async (_req: Request, res: Response) => {
    try {
      const actionItems = await ActionItem.findAll({
        where: {
          dueAt: {
            [Op.gt]: new Date(),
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
    } catch (error) {
      console.error('[Get Future Action Items Error]', error);
      return res.status(500).json({ message: 'Internal server error.' });
    }
  },
};
