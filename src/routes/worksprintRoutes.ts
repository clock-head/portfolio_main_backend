import express from 'express';
const router = express.Router();
const worksprintController = require('../controllers/worksprintController');
const { requireOperatorAuth } = require('../middleware/auth');

router.get(
  '/active',
  requireOperatorAuth,
  worksprintController.getActiveWorkSprint,
);

router.get(
  '/by-date',
  requireOperatorAuth,
  worksprintController.getWorksprintsByDate,
);

router.post(
  '/create',
  requireOperatorAuth,
  worksprintController.createNewWorksprint,
);

module.exports = router;
