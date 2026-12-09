import express from 'express';
const router = express.Router();
import consultationController from '../controllers/consultationController';
import stripeController from '../controllers/stripeController';
import { requireAuth, requireOperatorAuth } from '../middleware/auth';

// Booking Routes

// Get available dates for booking (public)
router.get('/available-dates', consultationController.getAvailableDates);

// Get available time slots for a specific date (public)
router.get(
  '/available-timeslots',
  consultationController.getAvailableTimeSlots,
);

router.get(
  '/user-consultations',
  requireAuth,
  consultationController.getUserConsultations,
);

router.get(
  '/all',
  requireOperatorAuth,
  consultationController.getAllActiveConsultations,
);

// Submit a new booking (guarded by auth middleware)
router.post('/create', requireAuth, consultationController.createConsultation);

router.post('/contact', consultationController.contact);

// Change Consultation status
router.patch(
  '/change-consultation-status/:consultationId',
  requireOperatorAuth,
  consultationController.changeConsultationStatus,
);

// (Optional) Get current user's booking
router.get(
  '/my-active-consultation',
  requireAuth,
  consultationController.getActiveConsultation,
);

// (Optional) Cancel a bookinggetUser
router.post('/cancel', requireAuth, consultationController.cancelConsultation);

// (Optional) Reschedule a booking
router.post(
  '/reschedule',
  requireAuth,
  consultationController.rescheduleConsultation,
);

router.post(
  '/:consultationId/checkout',
  requireAuth,
  stripeController.createConsultationCheckoutSession,
);

module.exports = router;
