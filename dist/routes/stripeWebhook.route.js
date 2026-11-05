"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const stripeController = require('../controllers/stripeController');
const router = (0, express_1.Router)();
router.post('/', stripeController.callWebhook);
exports.default = router;
