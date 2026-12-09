import { Router } from 'express';
import stripeController from '../controllers/stripeController';

const router = Router();

router.post('/consultation', stripeController.callConsultationWebhook);

export default router;
