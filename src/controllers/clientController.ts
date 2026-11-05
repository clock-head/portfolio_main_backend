const bcrypt = require('bcrypt');
const crypto = require('crypto');
import { CustomRequest, CustomResponse } from '../types/User';
import { getUsersByAdminId } from '../repositories/client.repositories';

module.exports = {
  getUsersByAdminId: async (req: CustomRequest, res: CustomResponse) => {
    try {
      const { adminId } = req.query;

      console.log(
        'Received request to get clients for consultant ID:',
        adminId,
      );

      if (!adminId) {
        return res.status(400).json({
          message: 'Consultant ID is required.',
        });
      }

      const data = await getUsersByAdminId(adminId as string);

      if (data.users.length === 0 && data.errorCode) {
        return res.status(data.errorCode);
      }

      return res.status(200).json({ users: data.users });
    } catch (error) {
      console.error('[Get Clients By Consultant Error]', error);
      return res.status(500).json({ message: 'Internal server error.' });
    }
  },
};
