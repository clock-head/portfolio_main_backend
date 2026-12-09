"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const router = express_1.default.Router();
const consultationController_1 = __importDefault(require("../controllers/consultationController"));
const stripeController_1 = __importDefault(require("../controllers/stripeController"));
const auth_1 = require("../middleware/auth");
// Booking Routes
// Get available dates for booking (public)
router.get('/available-dates', consultationController_1.default.getAvailableDates);
// Get available time slots for a specific date (public)
router.get('/available-timeslots', consultationController_1.default.getAvailableTimeSlots);
router.get('/user-consultations', auth_1.requireAuth, consultationController_1.default.getUserConsultations);
router.get('/all', auth_1.requireOperatorAuth, consultationController_1.default.getAllActiveConsultations);
// Submit a new booking (guarded by auth middleware)
router.post('/create', auth_1.requireAuth, consultationController_1.default.createConsultation);
router.post('/contact', consultationController_1.default.contact);
// Change Consultation status
router.patch('/change-consultation-status/:consultationId', auth_1.requireOperatorAuth, consultationController_1.default.changeConsultationStatus);
// (Optional) Get current user's booking
router.get('/my-active-consultation', auth_1.requireAuth, consultationController_1.default.getActiveConsultation);
// (Optional) Cancel a bookinggetUser
router.post('/cancel', auth_1.requireAuth, consultationController_1.default.cancelConsultation);
// (Optional) Reschedule a booking
router.post('/reschedule', auth_1.requireAuth, consultationController_1.default.rescheduleConsultation);
router.post('/:consultationId/checkout', auth_1.requireAuth, stripeController_1.default.createConsultationCheckoutSession);
module.exports = router;
