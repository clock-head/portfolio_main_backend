import { VerificationScope } from './verificationScopes';

export interface VerificationAttemptCreationAttributes {
  ip: string;
  scope: VerificationScope;
  attempts: number;
  lockedUntil: Date | null;
}
