import { transporter } from '../utils/email';
const bcrypt = require('bcrypt');
const crypto = require('crypto');
import { User, Verification } from '../models';
import { VerificationScope } from '../types/verificationScopes';
const SibApiV3Sdk = require('@sendinblue/client');

const brevoClient = new SibApiV3Sdk.TransactionalEmailsApi();
brevoClient.setApiKey(
  SibApiV3Sdk.TransactionalEmailsApiApiKeys.apiKey,
  process.env.BREVO_API_KEY,
);

interface emailInterface {
  to: string;
  subject: string;
  htmlContent: string;
  textContent?: string;
  senderName?: string;
  senderEmail?: string;
}

export async function sendEmail({
  to,
  subject,
  htmlContent,
  textContent = 'View this email in an HTML-capable client.',
  senderName = 'Operator',
  senderEmail = 'operator@clockhead.dev',
}: emailInterface) {
  try {
    const response = await brevoClient.sendTransacEmail({
      sender: { name: senderName, email: senderEmail },
      to: [{ email: to }],
      subject,
      htmlContent,
      textContent,
    });

    console.log('Email sent:', response.body.messageId || response);
    return response;
  } catch (error: any) {
    console.error(
      'Error sending email:',
      error.response?.body || error.message,
    );

    throw error;
  }
}

export const sendVerificationEmail = async (
  to: string,
  token: string,
  senderName: string = 'Operator',
  senderEmail: string = 'operator@clockhead.dev',
) => {
  const domain =
    process.env.NODE_ENV === 'production'
      ? 'https://clockhead.dev'
      : 'localhost:5174';

  const verifyUrl = `${domain}/verify?token=${token}`;
  await sendEmail({
    to,
    subject: 'Verify your email address',
    htmlContent: `
      <p>Hello,</p>
      <p>Click below to verify your email address:</p>
      <a href="${verifyUrl}">${verifyUrl}</a>
    `,
    senderName: senderName,
    senderEmail: senderEmail,
  });
};

export const sendRecoveryEmail = async (
  to: string,
  token: string,
  senderName: string = 'Operator',
  senderEmail: string = 'operator@clockhead.dev',
) => {
  const domain =
    process.env.NODE_ENV === 'production'
      ? 'https://clockhead.dev'
      : 'localhost:5174';

  const recoveryUrl = `${domain}/reset-password?token=${token}&email=${to}`;
  await sendEmail({
    to,
    subject: 'Reset your password',
    htmlContent: `
      <p>Hello,</p>
      <p>Click below to reset your password</p>
      <a href="${recoveryUrl}"> ${recoveryUrl} </a>
    `,
    senderName: senderName,
    senderEmail: senderEmail,
  });
};

export const generateVerificationToken = async (
  email: string,
  verificationType: VerificationScope,
) => {
  const user = await User.findOne({ where: { email: email.toLowerCase() } });
  if (!user) throw new Error('User not found.');

  const token = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

  // Issuing a new token invalidates older unconsumed tokens for this purpose.
  await Verification.destroy({
    where: {
      userId: user.user_id,
      verificationType,
      consumedAt: null,
    },
  });

  await Verification.create({
    userId: user.user_id,
    tokenHash,
    verificationType,
    verificationAttempts: 0,
    expiresAt,
    consumedAt: null,
  });

  // Only the raw token is sent to the user; it is never persisted.
  return token;
};
