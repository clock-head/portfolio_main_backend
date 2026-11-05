"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const router = express_1.default.Router();
const consultationController = require('../controllers/consultationController');
const auth_1 = require("../middleware/auth");
// Booking Routes
// Get available dates for booking (public)
router.get('/available-dates', consultationController.getAvailableDates);
// Get available time slots for a specific date (public)
router.get('/available-timeslots', consultationController.getAvailableTimeSlots);
router.get('/user-consultations', auth_1.requireAuth, consultationController.getUserConsultations);
router.get('/all', auth_1.requireOperatorAuth, consultationController.getAllActiveConsultations);
// Submit a new booking (guarded by auth middleware)
router.post('/create', auth_1.requireAuth, consultationController.createConsultation);
router.post('/contact', consultationController.contact);
// Change Consultation status
router.patch('/change-consultation-status/:consultationId', auth_1.requireOperatorAuth, consultationController.changeConsultationStatus);
// (Optional) Get current user's booking
router.get('/my-active-consultation', auth_1.requireAuth, consultationController.getActiveConsultation);
// (Optional) Cancel a bookinggetUser
router.post('/cancel', auth_1.requireAuth, consultationController.cancelConsultation);
// (Optional) Reschedule a booking
router.post('/reschedule', auth_1.requireAuth, consultationController.rescheduleConsultation);
module.exports = router;
