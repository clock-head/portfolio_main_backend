import { Op } from 'sequelize';
import { addMinutes, isAfter } from 'date-fns';
import { User } from '../models/user.model';
import { IpVerificationAttempt } from '../models/ipverificationattempt.model';
import { Verification } from '../models/verification.model';
import { VerificationScope } from '../types/verificationScopes';
import crypto from 'crypto';

const MAX_INVALID_ATTEMPTS = 5;
const MAX_IP_ATTEMPTS = 10;
const LOCK_DURATION_MINUTES = 15;

export class VerificationService {
  private ip: string;
  private scope: VerificationScope;

  constructor(ip: string, scope: VerificationScope) {
    this.ip = ip;
    this.scope = scope;
  }

  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  async isIpBlocked(): Promise<boolean> {
    console.log(`Checking if IP ${this.ip} is blocked for scope ${this.scope}`);
    const attempt = await IpVerificationAttempt.findOne({
      where: { ip: this.ip, scope: this.scope },
    });

    console.log(attempt);

    return !!(
      attempt?.lockedUntil && isAfter(new Date(attempt.lockedUntil), new Date())
    );
  }

  async IncrementAttempts(): Promise<void> {
    console.log(
      `Incrementing attempts for IP ${this.ip} and scope ${this.scope}`,
    );
    const attempt = await IpVerificationAttempt.findOne({
      where: { ip: this.ip, scope: this.scope },
    });

    if (!attempt) {
      await IpVerificationAttempt.create({
        ip: this.ip,
        scope: this.scope,
        attempts: 1,
      });
    } else {
      attempt.attempts += 1;
      if (attempt.attempts >= MAX_IP_ATTEMPTS) {
        attempt.lockedUntil = addMinutes(new Date(), LOCK_DURATION_MINUTES);
      }
      await attempt.save();
    }
  }

  async resetIpAttempts(): Promise<void> {
    console.log(`Resetting attempts for IP ${this.ip} and scope ${this.scope}`);
    const attempt = await IpVerificationAttempt.findOne({
      where: { ip: this.ip, scope: this.scope },
    });
    if (attempt) {
      attempt.attempts = 0;
      attempt.lockedUntil = null;
      await attempt.save();
    }
  }

  async findValidVerificationByToken(
    token: string,
  ): Promise<Verification | null> {
    return await Verification.findOne({
      where: {
        tokenHash: this.hashToken(token),
        verificationType: this.scope,
        consumedAt: null,
        expiresAt: { [Op.gt]: new Date() },
      },
      include: [{ model: User }],
    });
  }

  async handleInvalidToken(token: string): Promise<void> {
    const verification = await Verification.findOne({
      where: {
        tokenHash: this.hashToken(token),
        verificationType: this.scope,
      },
      include: [{ model: User }],
    });

    if (verification) {
      verification.verificationAttempts += 1;

      if (
        verification.verificationAttempts >= MAX_INVALID_ATTEMPTS &&
        verification.user
      ) {
        verification.user.lockedUntil = addMinutes(
          new Date(),
          LOCK_DURATION_MINUTES,
        );
        await verification.user.save();
      }

      await verification.save();
    }

    await this.IncrementAttempts();
  }

  async isUserSoftLocked(user: User): Promise<boolean> {
    return !!(
      user.lockedUntil && isAfter(new Date(user.lockedUntil), new Date())
    );
  }

  async verifyUser(verification: Verification): Promise<void> {
    const user = verification.user;
    if (!user) throw new Error('Verification user not found.');

    user.emailVerified = true;
    user.lockedUntil = null;
    verification.consumedAt = new Date();
    verification.verificationAttempts = 0;
    await user.save();
    await verification.save();
    await this.resetIpAttempts();
  }
}
