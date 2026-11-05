const bcrypt = require('bcrypt');
const crypto = require('crypto');
import { User, Session, Verification } from '../models';
import { CustomRequest, CustomResponse } from '../types/User';

module.exports = {
  getAdminSession: async (req: CustomRequest, res: CustomResponse) => {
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
