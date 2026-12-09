"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRateLimiter = void 0;
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const keyGenerator = (req, res) => {
    return req.ip ?? 'unknown'; // Use the IP address as the key
};
exports.authRateLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 50, // Limit each IP to 100 requests per windowMs
    message: {
        status: 'error',
        message: 'Too many requests, please try again later.',
    },
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
    keyGenerator,
    handler: (req, res) => {
        console.log(`Rate limit exceeded for IP: ${req.ip ?? 'unknown'}`);
        res.status(429).json({
            status: 'fail',
            message: 'Too many login attempts, please try again later.',
        });
    },
});
