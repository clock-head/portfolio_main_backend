import express from 'express';
const router = express.Router();
const clientController = require('../controllers/clientController');
import { requireAuth, requireOperatorAuth } from '../middleware/auth';

// Get Consultation by Client ID (guarded by auth middleware)
router.get(
  '/users-by-admin',
  requireOperatorAuth,
  clientController.getUsersByAdminId,
);

module.exports = router;
