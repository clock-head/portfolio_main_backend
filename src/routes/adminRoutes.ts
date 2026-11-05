import express from 'express';
const router = express.Router();
const adminController = require('../controllers/adminController');
import { requireOperatorAuth } from '../middleware/auth';
import { authRateLimiter } from '../middleware/rateLimiter';

router.get('/session', requireOperatorAuth, adminController.getAdminSession);

module.exports = router;
