"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VerificationService = void 0;
const sequelize_1 = require("sequelize");
const date_fns_1 = require("date-fns");
const user_model_1 = require("../models/user.model");
const ipverificationattempt_model_1 = require("../models/ipverificationattempt.model");
const verification_model_1 = require("../models/verification.model");
const crypto_1 = __importDefault(require("crypto"));
const MAX_INVALID_ATTEMPTS = 5;
const MAX_IP_ATTEMPTS = 10;
const LOCK_DURATION_MINUTES = 15;
class VerificationService {
    constructor(ip, scope) {
        this.ip = ip;
        this.scope = scope;
    }
    hashToken(token) {
        return crypto_1.default.createHash('sha256').update(token).digest('hex');
    }
    async isIpBlocked() {
        console.log(`Checking if IP ${this.ip} is blocked for scope ${this.scope}`);
        const attempt = await ipverificationattempt_model_1.IpVerificationAttempt.findOne({
            where: { ip: this.ip, scope: this.scope },
        });
        console.log(attempt);
        return !!(attempt?.lockedUntil && (0, date_fns_1.isAfter)(new Date(attempt.lockedUntil), new Date()));
    }
    async IncrementAttempts() {
        console.log(`Incrementing attempts for IP ${this.ip} and scope ${this.scope}`);
        const attempt = await ipverificationattempt_model_1.IpVerificationAttempt.findOne({
            where: { ip: this.ip, scope: this.scope },
        });
        if (!attempt) {
            await ipverificationattempt_model_1.IpVerificationAttempt.create({
                ip: this.ip,
                scope: this.scope,
                attempts: 1,
            });
        }
        else {
            attempt.attempts += 1;
            if (attempt.attempts >= MAX_IP_ATTEMPTS) {
                attempt.lockedUntil = (0, date_fns_1.addMinutes)(new Date(), LOCK_DURATION_MINUTES);
            }
            await attempt.save();
        }
    }
    async resetIpAttempts() {
        console.log(`Resetting attempts for IP ${this.ip} and scope ${this.scope}`);
        const attempt = await ipverificationattempt_model_1.IpVerificationAttempt.findOne({
            where: { ip: this.ip, scope: this.scope },
        });
        if (attempt) {
            attempt.attempts = 0;
            attempt.lockedUntil = null;
            await attempt.save();
        }
    }
    async findValidVerificationByToken(token) {
        return await verification_model_1.Verification.findOne({
            where: {
                tokenHash: this.hashToken(token),
                verificationType: this.scope,
                consumedAt: null,
                expiresAt: { [sequelize_1.Op.gt]: new Date() },
            },
            include: [{ model: user_model_1.User }],
        });
    }
    async handleInvalidToken(token) {
        const verification = await verification_model_1.Verification.findOne({
            where: {
                tokenHash: this.hashToken(token),
                verificationType: this.scope,
            },
            include: [{ model: user_model_1.User }],
        });
        if (verification) {
            verification.verificationAttempts += 1;
            if (verification.verificationAttempts >= MAX_INVALID_ATTEMPTS &&
                verification.user) {
                verification.user.lockedUntil = (0, date_fns_1.addMinutes)(new Date(), LOCK_DURATION_MINUTES);
                await verification.user.save();
            }
            await verification.save();
        }
        await this.IncrementAttempts();
    }
    async isUserSoftLocked(user) {
        return !!(user.lockedUntil && (0, date_fns_1.isAfter)(new Date(user.lockedUntil), new Date()));
    }
    async verifyUser(verification) {
        const user = verification.user;
        if (!user)
            throw new Error('Verification user not found.');
        user.emailVerified = true;
        user.lockedUntil = null;
        verification.consumedAt = new Date();
        verification.verificationAttempts = 0;
        await user.save();
        await verification.save();
        await this.resetIpAttempts();
    }
}
exports.VerificationService = VerificationService;
