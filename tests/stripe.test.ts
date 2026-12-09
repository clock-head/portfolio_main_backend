import request from 'supertest';
import { randomUUID } from 'node:crypto';
import { app } from '../src/app';
import { CheckoutAttempt, Consultation, User, Timeslot } from '../src/models';
import {
  afterEach,
  beforeEach,
  beforeAll,
  describe,
  expect,
  it,
  jest,
} from '@jest/globals';

import { getBackendPid, waitForBlocker } from './helpers/blockerTesters';

import Stripe from 'stripe';
import { seedCheckoutFixture } from './fixtures/checkout';
import { QueryTypes } from 'sequelize';
import { stripe } from '../src/controllers/stripeController';
import { sequelize } from '../src/models';

async function createTestUser(role: 'owner' | 'other') {
  const email = `checkout-${role}-${randomUUID()}@example.com`;
  const password = `Test!${randomUUID()}9a`;
  const firstName = 'John';
  const lastName = 'Doe';

  //check the signup route

  const response = await request(app)
    .post('/api/auth/signup')
    .send({ email, password, firstName, lastName });

  expect(response.body.message).toBe('User created successfully.');
  expect(response.status).toBe(201);

  const user = await User.findOne({
    where: { email },
    rejectOnEmpty: true,
  });

  user.emailVerified = true;
  await user.save();

  return {
    userId: user.user_id,
    email,
    password,
  };
}

describe('Stripe Checkout and Webhook routes', () => {
  type CheckoutFixture = Awaited<ReturnType<typeof seedCheckoutFixture>>;

  let requestKey: string;
  let requestKeyB: string;
  let fixture: CheckoutFixture | undefined;
  let secondFixture: CheckoutFixture | undefined;
  const spyOnStripeCreate = () =>
    jest.spyOn(stripe.checkout.sessions, 'create');
  let stripeCreate: jest.SpiedFunction<typeof stripe.checkout.sessions.create>;
  let timeslotSpy: jest.SpiedFunction<typeof Timeslot.findByPk>;
  let timeslot: Timeslot | undefined;

  function requireFixture(): CheckoutFixture {
    if (!fixture) {
      throw new Error('Checkout fixture was not initialized.');
    }

    return fixture;
  }

  function requireSecondFixture(): CheckoutFixture {
    if (!secondFixture) {
      throw new Error('second fixture not initialized.');
    }

    return secondFixture;
  }

  //add this route

  const checkoutPath = () =>
    `/api/consultations/${requireFixture().consultation.consultation_id}/checkout`;

  // const webHookPath = () => `/api/`;

  beforeAll(async () => {
    const sequelize = CheckoutAttempt.sequelize;

    if (!sequelize) {
      throw new Error('CheckoutAttempt has no Sequelize connection.');
    }

    const [result] = await sequelize.query<{ database: string }>(
      'SELECT current_database() AS database',
      { type: QueryTypes.SELECT },
    );

    expect(result?.database).toBe('test_db');
  });

  beforeEach(async () => {
    stripeCreate = spyOnStripeCreate();

    const ownerUser = await createTestUser('owner');
    const otherUser = await createTestUser('other');

    timeslot = await Timeslot.create({
      selectedDate: '2026-01-15',
      startTime: '10:00:00',
      endTime: '10:30:00',
      blocked: false,
    });

    //check the login route.

    requestKey = randomUUID();
    requestKeyB = randomUUID();
    fixture = await seedCheckoutFixture(
      request.agent(app),
      request.agent(app),
      {
        loginPath: '/api/auth/login',
        owner: ownerUser,
        otherUser,
        consultationFields: {
          timeslotId: timeslot.timeslot_id,
        },
      },
    );

    secondFixture = await seedCheckoutFixture(
      request.agent(app),
      request.agent(app),
      {
        loginPath: '/api/auth/login',
        owner: otherUser,
        otherUser: ownerUser,
        consultationFields: {
          timeslotId: timeslot.timeslot_id,
        },
      },
    );
  });

  afterEach(async () => {
    const fixtureToClean = fixture;
    const timeslotToClean = timeslot;
    const otherFixtureToClean = secondFixture;

    fixture = undefined;
    secondFixture = undefined;
    timeslot = undefined;

    await fixtureToClean?.cleanup();
    await otherFixtureToClean?.cleanup();
    await timeslotToClean?.destroy();

    jest.restoreAllMocks();
  });

  it('rejects a caller who does not own the consultation', async () => {
    const { consultation, otherUser } = requireFixture();

    const response = await otherUser
      .post(checkoutPath())
      .set('idempotency-key', requestKey);

    console.log('Checkout response', {
      status: response.status,
      message: response.body?.message ?? response.text,
    });

    expect(response.body.message).toBe('Consultation access denied.');
    expect(response.status).toBe(403);

    expect(stripeCreate).not.toHaveBeenCalled();
    expect(
      await CheckoutAttempt.count({
        where: { consultationId: consultation.consultation_id },
      }),
    ).toBe(0);
  });

  it('rejects a consultation that is already confirmed', async () => {
    const { consultation, owner } = requireFixture();

    await consultation.update({ resolutionStatus: 'confirmed' });

    await owner
      .post(checkoutPath())
      .set('idempotency-key', requestKey)
      .expect(409);

    expect(stripeCreate).not.toHaveBeenCalled();
    expect(
      await CheckoutAttempt.count({
        where: { consultationId: consultation.consultation_id },
      }),
    ).toBe(0);
  });

  it('reuses the attempt, Stripe key, and original price after a timeout', async () => {
    const { consultation, owner } = requireFixture();

    const consultationId = consultation.consultation_id;
    const originalAmount = consultation.chargeAmount;
    const stripeSessionId = 'cs_test_original';
    const checkoutUrl = 'https://checkout.stripe.com/c/pay/cs_test_original';

    console.log('leaking test:', consultationId);

    stripeCreate
      .mockRejectedValueOnce(new Error('Stripe response timed out.'))
      .mockResolvedValueOnce({
        id: stripeSessionId,
        url: checkoutUrl,
      } as Awaited<ReturnType<typeof stripe.checkout.sessions.create>>);

    const failedResponse = await owner
      .post(checkoutPath())
      .set('idempotency-key', requestKey);

    expect(failedResponse.status).toBe(500);
    expect(stripeCreate).toHaveBeenCalledTimes(1);
    expect(failedResponse.body.checkoutUrl).toBeUndefined();

    const attempt = await CheckoutAttempt.findOne({
      where: { consultationId, requestKey },
      rejectOnEmpty: true,
    });

    expect(attempt.stripeCheckoutSessionId).toBeNull();
    expect(attempt.amount).toBe(originalAmount);

    await consultation.update({ chargeAmount: originalAmount + 100 });

    const response = await owner
      .post(checkoutPath())
      .set('idempotency-key', requestKey);

    expect(response.body).toEqual(
      expect.objectContaining({
        checkoutUrl: 'https://checkout.stripe.com/c/pay/cs_test_original',
      }),
    );
    expect(response.status).toBe(200);

    expect(stripeCreate).toHaveBeenCalledTimes(2);

    const [firstCall, retryCall] = stripeCreate.mock.calls;
    expect(firstCall).toEqual([
      expect.objectContaining({
        line_items: [
          expect.objectContaining({
            price_data: expect.objectContaining({
              unit_amount: originalAmount,
            }),
          }),
        ],
      }),
      expect.objectContaining({
        idempotencyKey: `consultation-checkout-${attempt.checkout_attempt_id}`,
      }),
    ]);
    expect(retryCall).toEqual(firstCall);

    expect(await CheckoutAttempt.count({ where: { consultationId } })).toBe(1);
    await attempt.reload();
    expect(attempt.stripeCheckoutSessionId).toBe(stripeSessionId);
    expect(response?.body.checkoutUrl).toBe(checkoutUrl);
  });

  it('it prevents a second user from updating the timeslot when a first user is holding it through a FOR UPDATE lock.', async () => {
    const fixture = requireFixture();
    const secondFixture = requireSecondFixture();
    const ownerConsultation = fixture.consultation;
    const otherOwnerConsultation = secondFixture.consultation;

    console.log('owner consultation:', ownerConsultation);
    console.log('other consultation:', otherOwnerConsultation);

    const owner = fixture.owner;
    const otherUser = secondFixture.owner;

    const stripeSessionId = 'cs_test_original';
    const checkoutUrl = 'https://checkout.stripe.com/c/pay/cs_test_original';

    stripeCreate.mockResolvedValue({
      id: stripeSessionId,
      url: checkoutUrl,
    } as Awaited<ReturnType<typeof stripe.checkout.sessions.create>>);

    function createSignal() {
      let signal!: () => void;
      const promise = new Promise<void>((resolve) => {
        signal = resolve;
      });

      return { promise, signal };
    }

    const lockAcquired = createSignal();
    const resumeRequestA = createSignal();

    const realFindByPk = Timeslot.findByPk.bind(Timeslot);

    timeslotSpy = jest.spyOn(Timeslot, 'findByPk');

    let pidA: number | undefined;
    let pidB: number | undefined;
    const requestBPidReady = createSignal();

    timeslotSpy
      .mockImplementationOnce(async (id, options) => {
        console.log('[A] Entered findByPk spy.');

        pidA = await getBackendPid(options?.transaction);
        console.log('[A] Got backend PID.', pidA);

        const timeslot = await realFindByPk(id, options);
        console.log(timeslot);
        console.log('[A] Lock acquired. Signaling the test.');
        lockAcquired.signal();

        console.log('[A] Waiting for the test to resume.');
        await resumeRequestA.promise;
        console.log('[A] Resumed.');

        return timeslot;
      })
      .mockImplementationOnce(async (id, options) => {
        pidB = await getBackendPid(options?.transaction);

        requestBPidReady.signal();
        return realFindByPk(id, options);
      });

    const requestA = owner
      .post(`/api/consultations/${ownerConsultation.consultation_id}/checkout`)
      .set(`idempotency-key`, requestKey)
      .then((response) => response);

    let requestB: typeof requestA | undefined;

    try {
      console.log('[test] Waiting for A to acquire the lock.');
      await lockAcquired.promise;
      console.log('[test] Received As lock signal. Starting B.');
      // this is the promise that triggers the signal that lock is acquired.

      requestB = otherUser
        .post(
          `/api/consultations/${otherOwnerConsultation.consultation_id}/checkout`,
        )
        .set(`idempotency-key`, requestKeyB)
        .then((response) => response);

      console.log('[test] Waiting for Bs database PID');
      await requestBPidReady.promise;
      console.log('[test] Received Bs PID:', pidB);

      if (pidA === undefined || pidB === undefined) {
        throw new Error(
          'Expected both checkout transactions to have a backend PID.',
        );
      }

      const blockers = await waitForBlocker(pidB, pidA, 2_000);
      expect(blockers).toContain(pidA);
    } finally {
      console.log('[test] Releasing A.');
      resumeRequestA.signal();
    }

    const [responseA, responseB] = await Promise.all([requestA, requestB]);

    expect(responseA.status).toBe(200);
    expect(responseA.body.checkoutUrl).toBe(checkoutUrl);
    expect(responseB.status).toBe(409);

    expect(stripeCreate).toHaveBeenCalledTimes(1);
  });
});
