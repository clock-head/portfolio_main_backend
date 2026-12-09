import type request from 'supertest';
import type { CreationAttributes } from 'sequelize';
import { CheckoutAttempt, Consultation } from '../../src/models';

type Agent = ReturnType<typeof request.agent>;

type TestUser = {
  userId: number;
  email: string;
  password: string;
};

type CheckoutFixtureOptions = {
  loginPath: string;
  owner: TestUser;
  otherUser: TestUser;
  consultationFields: Omit<
    CreationAttributes<Consultation>,
    'userId' | 'resolutionStatus' | 'chargeAmount'
  >;
  chargeAmount?: number;
};

export async function seedCheckoutFixture(
  ownerAgent: Agent,
  otherUserAgent: Agent,
  options: CheckoutFixtureOptions,
) {
  const { loginPath, owner, otherUser, consultationFields } = options;

  await ownerAgent
    .post(loginPath)
    .send({ email: owner.email, password: owner.password })
    .expect(200);

  await otherUserAgent
    .post(loginPath)
    .send({ email: otherUser.email, password: otherUser.password })
    .expect(200);

  const consultation = await Consultation.create({
    ...consultationFields,
    userId: owner.userId,
    resolutionStatus: 'pending',
    chargeAmount: options.chargeAmount ?? 5000,
  });

  return {
    consultation,
    owner: ownerAgent,
    otherUser: otherUserAgent,

    cleanup: async () => {
      await CheckoutAttempt.destroy({
        where: { consultationId: consultation.consultation_id },
      });
      await consultation.destroy();
    },
  };
}
