"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const stripeController_1 = __importDefault(require("../controllers/stripeController"));
const router = (0, express_1.Router)();
router.post('/consultation', stripeController_1.default.callConsultationWebhook);
exports.default = router;
