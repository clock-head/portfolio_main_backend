import express from 'express';
const router = express.Router();
const authController = require('../controllers/authController');
import { requireAuth, requireOperatorAuth } from '../middleware/auth';
import { authRateLimiter } from '../middleware/rateLimiter';

// Auth endpoints
router.post('/signup', authRateLimiter, authController.signup);
router.post('/login', authRateLimiter, authController.login);
router.post('/logout', requireAuth, authController.logout);
router.get('/me', authController.getCurrentUser);
router.patch('/verify-signup-email', authController.verifySignupEmail);
router.patch('/verify-reset-email', authController.verifyResetEmail);
router.post('/send-verification-email', authController.sendVerificationEmail);
router.options('/send-password-recovery-email', (req, res) => {
  res.sendStatus(200);
});
router.post(
  '/send-password-recovery-email',
  authController.sendPasswordRecoveryEmail,
);
router.patch('/reset-user-password', authController.resetUserPassword);

module.exports = router;
