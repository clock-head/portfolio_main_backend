import { VerificationScope } from './verificationScopes';

export interface IpVerificationAttemptCreationAttributes {
  ip: string;
  scope: VerificationScope;
  attempts: number;
  lockedUntil: Date | null;
}
