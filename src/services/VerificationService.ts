import { Op } from 'sequelize';
import { addMinutes, isAfter } from 'date-fns';
import { User } from '../models/user.model';
import { VerificationAttempt } from '../models/verificationattempt.model';
import { VerificationScope } from '../types/verificationScopes';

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

  async isIpBlocked(): Promise<boolean> {
    console.log(`Checking if IP ${this.ip} is blocked for scope ${this.scope}`);
    const attempt = await VerificationAttempt.findOne({
      where: { ip: this.ip, scope: this.scope },
    });

    return !!(
      attempt?.lockedUntil && isAfter(new Date(attempt.lockedUntil), new Date())
    );
  }

  async IncrementAttempts(): Promise<void> {
    console.log(
      `Incrementing attempts for IP ${this.ip} and scope ${this.scope}`
    );
    const attempt = await VerificationAttempt.findOne({
      where: { ip: this.ip, scope: this.scope },
    });

    if (!attempt) {
      await VerificationAttempt.create({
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
    const attempt = await VerificationAttempt.findOne({
      where: { ip: this.ip, scope: this.scope },
    });
    if (attempt) {
      attempt.attempts = 0;
      attempt.lockedUntil = null;
      await attempt.save();
    }
  }

  async findValidUserByToken(token: string): Promise<User | null> {
    console.log(`Finding user by token ${token} for scope ${this.scope}`);
    return User.findOne({
      where: {
        emailVerificationToken: token,
        emailVerificationExpiresAt: { [Op.gt]: new Date() },
      },
    });
  }

  async handleInvalidToken(token: string): Promise<void> {
    console.log(`Handling invalid token ${token} for scope ${this.scope}`);
    const user = await User.findOne({
      where: { emailVerificationToken: token },
    });

    if (user) {
      user.verificationAttempts = (user.verificationAttempts || 0) + 1;

      if (user.verificationAttempts >= MAX_INVALID_ATTEMPTS) {
        user.lockedUntil = addMinutes(new Date(), LOCK_DURATION_MINUTES);
      }

      await user.save();
    }

    await this.IncrementAttempts();
  }

  async isUserSoftLocked(user: User): Promise<boolean> {
    return !!(
      user.lockedUntil && isAfter(new Date(user.lockedUntil), new Date())
    );
  }

  async verifyUser(user: User): Promise<void> {
    user.emailVerified = true;
    user.emailVerificationToken = null;
    user.emailVerificationExpiresAt = null;
    user.verificationAttempts = 0;
    user.lockedUntil = null;
    await user.save();
    await this.resetIpAttempts();
  }
}
