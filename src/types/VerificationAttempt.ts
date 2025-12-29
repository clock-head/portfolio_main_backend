import { VerificationScope } from '../constants/verificationScopes';

export interface VerificationAttemptCreationAttributes {
  ip: string;
  scope: VerificationScope;
  attempts: number;
  lockedUntil: Date | null;
}
