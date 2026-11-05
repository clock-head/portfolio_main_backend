export interface VerificationCreationAttributes {
  userId: number;
  tokenHash: string;
  verificationType: string;
  verificationAttempts?: number;
  expiresAt: Date;
  consumedAt?: Date | null;
}
