import request from 'supertest';
import crypto from 'crypto';
import { addMinutes } from 'date-fns';
import { app } from '../src/app';
import { User } from '../src/models/user.model';
import { Verification } from '../src/models/verification.model';
import { VerificationAttempt } from '../src/models/verificationattempt.model';
import { VERIFICATION_SCOPES } from '../src/types/verificationScopes';
import { describe, beforeEach, it, expect } from '@jest/globals';

describe('signup email verification API', () => {
  let testToken: string;

  beforeEach(async () => {
    await Verification.destroy({ where: {} });
    await VerificationAttempt.destroy({ where: {} });
    await User.destroy({ where: {} });

    testToken = 'valid-test-token-1234';
    const user = await User.create({
      email: 'test@example.com',
      passwordHash: 'not-used-in-this-test',
      firstName: 'Test',
      lastName: 'User',
      isAdmin: false,
      emailVerified: false,
    });

    await Verification.create({
      userId: user.user_id,
      tokenHash: crypto.createHash('sha256').update(testToken).digest('hex'),
      verificationType: VERIFICATION_SCOPES.SIGNUP_EMAIL_VERIFY,
      verificationAttempts: 0,
      expiresAt: addMinutes(new Date(), 10),
      consumedAt: null,
    });
  });

  it('verifies a valid token and consumes its verification record', async () => {
    const res = await request(app).patch(
      `/api/auth/verify-signup-email?token=${testToken}`,
    );

    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Email verified successfully.');

    const user = await User.findOne({ where: { email: 'test@example.com' } });
    const verification = await Verification.findByPk(
      crypto.createHash('sha256').update(testToken).digest('hex'),
    );
    expect(user?.emailVerified).toBe(true);
    expect(verification?.consumedAt).not.toBeNull();
  });

  it('rejects an invalid token and creates an IP attempt record', async () => {
    const res = await request(app).patch(
      '/api/auth/verify-signup-email?token=wrong-token-999',
    );

    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Invalid or expired token.');

    const attempts = await VerificationAttempt.findAll();
    expect(attempts).toHaveLength(1);
    expect(attempts[0].ip).toBeDefined();
    expect(attempts[0].scope).toBe(VERIFICATION_SCOPES.SIGNUP_EMAIL_VERIFY);
    expect(attempts[0].attempts).toBe(1);
  });

  it('blocks verification if the IP is locked out', async () => {
    await VerificationAttempt.create({
      ip: '::ffff:127.0.0.1',
      scope: VERIFICATION_SCOPES.SIGNUP_EMAIL_VERIFY,
      attempts: 20,
      lockedUntil: addMinutes(new Date(), 10),
    });

    const res = await request(app).patch(
      `/api/auth/verify-signup-email?token=${testToken}`,
    );

    expect(res.status).toBe(429);
    expect(res.body.message).toMatch(/Too many attempts/);
  });

  it('blocks verification if the user is soft-locked', async () => {
    const user = await User.findOne({ where: { email: 'test@example.com' } });
    if (user) {
      user.lockedUntil = addMinutes(new Date(), 10);
      await user.save();
    }

    const res = await request(app).patch(
      `/api/auth/verify-signup-email?token=${testToken}`,
    );

    expect(res.status).toBe(403);
    expect(res.body.message).toMatch(/temporarily disabled/);
  });

  it('returns 400 for a missing token', async () => {
    const res = await request(app).patch('/api/auth/verify-signup-email');

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/Invalid or missing token/);
  });
});
