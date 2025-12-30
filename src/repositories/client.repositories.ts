import { User } from '../models/user.model';
import { CustomRequest, CustomResponse } from '../types/User';

async function getClientsByConsultantId(consultantId: string): Promise<User[]> {
  const clients = await User.findAll({
    where: { consultantId: consultantId },
  });

  if (!clients) {
    throw new Error('No clients found for the given consultant ID.');
  }

  return clients;
}

export { getClientsByConsultantId };
