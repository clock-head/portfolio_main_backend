export const VERIFICATION_SCOPES = {
  SIGNUP_EMAIL_VERIFY: 'signup_email_verify',
  PASSWORD_RESET_VERIFY: 'password_reset_verify',
} as const;

export type VerificationScope =
  (typeof VERIFICATION_SCOPES)[keyof typeof VERIFICATION_SCOPES];
