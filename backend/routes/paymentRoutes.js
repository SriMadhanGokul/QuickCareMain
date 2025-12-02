// routes/paymentRoutes.js
const express = require("express");
const { createWorkerPayment } = require("../controllers/paymentController");
const { createRazorpayOrder } = require("../controllers/paymentController");
const router = express.Router();

router.post("/worker", createWorkerPayment);
router.post("/create-razorpay-order", createRazorpayOrder);

module.exports = router;
