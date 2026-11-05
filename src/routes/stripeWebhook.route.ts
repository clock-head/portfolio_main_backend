import { Router } from 'express';
const stripeController = require('../controllers/stripeController');

const router = Router();

router.post('/', stripeController.callWebhook);

export default router;
