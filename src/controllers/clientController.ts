const bcrypt = require('bcrypt');
const crypto = require('crypto');
import { CustomRequest, CustomResponse } from '../types/User';
import { getClientsByConsultantId } from '../repositories/client.repositories';

module.exports = {
  getConsultationsByClientId: async (
    req: CustomRequest,
    res: CustomResponse
  ) => {
    try {
    } catch (error) {
      console.error('[Get Consultations By Client Error]', error);
      return res.status(500).json({ message: 'Internal server error.' });
    }
  },

  getClientsByConsultantId: async (req: CustomRequest, res: CustomResponse) => {
    try {
      const { consultantId } = req.query;
      if (!consultantId) {
        return res.status(400).json({
          message: 'Consultant ID is required.',
        });
      }

      const clients = await getClientsByConsultantId(consultantId as string);
      return res.status(200).json({ clients });
    } catch (error) {
      console.error('[Get Clients By Consultant Error]', error);
      return res.status(500).json({ message: 'Internal server error.' });
    }
  },
};
