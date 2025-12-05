import express from 'express';
const router = express.Router();
const authController = require('../controllers/authController');
import { requireAuth, requireOperatorAuth } from '../middleware/auth';
import { authRateLimiter } from '../middleware/rateLimiter';
const verifyEmailController = require('../controllers/verifyEmailController');

// Auth endpoints
router.post('/signup', authRateLimiter, authController.signup);
router.post('/login', authRateLimiter, authController.login);
router.post('/logout', requireAuth, authController.logout);
router.get('/me', authController.getCurrentUser);
router.patch('/verify-email', authController.verifyEmail);
router.post('/send-verification-email', authController.sendVerificationEmail);
router.post(
  '/send-password-recovery-email',
  (req, res, next) => {
    console.log('SPECIFIC PASSWORD RECOVERY ROUTE HIT');
    next();
  },
  authController.sendPasswordRecoveryEmail
);
router.patch('/reset-user-password', authController.resetUserPassword);

module.exports = router;
