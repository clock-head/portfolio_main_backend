"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const router = express_1.default.Router();
const clientController = require('../controllers/clientController');
const auth_1 = require("../middleware/auth");
// Get Consultation by Client ID (guarded by auth middleware)
router.get('/clients-by-consultant', auth_1.requireOperatorAuth, clientController.getClientsByConsultantId);
router.get('/consultations-by-client', auth_1.requireAuth, clientController.getConsultationsByClientId);
