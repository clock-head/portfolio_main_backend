import { User } from '../models/user.model';

interface Payload {
  users: User[];
  errorCode?: number | null;
}

export const getUsersByAdminId = async (adminId: string): Promise<Payload> => {
  const payload: Payload = { users: [], errorCode: null };

  if (!adminId) {
    payload.errorCode = 404;
    return payload;
  }

  const users = await User.findAll({
    where: { adminId: adminId },
  });

  if (users.length === 0) {
    payload.errorCode = 401;
    return payload;
  }

  payload.users = users;

  return payload;
};
