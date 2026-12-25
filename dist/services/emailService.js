"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateVerificationToken = exports.sendRecoveryEmail = exports.sendVerificationEmail = void 0;
exports.sendEmail = sendEmail;
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const models_1 = require("../models");
const SibApiV3Sdk = require('@sendinblue/client');
const brevoClient = new SibApiV3Sdk.TransactionalEmailsApi();
brevoClient.setApiKey(SibApiV3Sdk.TransactionalEmailsApiApiKeys.apiKey, process.env.BREVO_API_KEY);
async function sendEmail({ to, subject, htmlContent, textContent = 'View this email in an HTML-capable client.', senderName = 'Operator', senderEmail = 'operator@clockhead.dev', }) {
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
    }
    catch (error) {
        console.error('Error sending email:', error.response?.body || error.message);
        throw error;
    }
}
const sendVerificationEmail = async (to, token, senderName = 'Operator', senderEmail = 'operator@clockhead.dev') => {
    const domain = process.env.NODE_ENV === 'production'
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
exports.sendVerificationEmail = sendVerificationEmail;
const sendRecoveryEmail = async (to, token, senderName = 'Operator', senderEmail = 'operator@clockhead.dev') => {
    const domain = process.env.NODE_ENV === 'production'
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
exports.sendRecoveryEmail = sendRecoveryEmail;
const generateVerificationToken = async (email, verificationType) => {
    const user = await models_1.User.findOne({ where: { email: email.toLowerCase() } });
    if (!user)
        throw new Error('User not found.');
    const token = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    // Issuing a new token invalidates older unconsumed tokens for this purpose.
    await models_1.Verification.destroy({
        where: {
            userId: user.user_id,
            verificationType,
            consumedAt: null,
        },
    });
    await models_1.Verification.create({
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
exports.generateVerificationToken = generateVerificationToken;
