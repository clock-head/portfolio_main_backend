import express from 'express';
const router = express.Router();
const actionItemController = require('../controllers/actionItemController');
import { requireOperatorAuth } from '../middleware/auth';

router.get('/all', requireOperatorAuth, actionItemController.getActionItems);

module.exports = router;
