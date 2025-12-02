// routes/invoiceRoutes.js
const express = require("express");
const {
  getInvoiceForBooking,
  getInvoiceForPayment,
} = require("../controllers/invoiceController");

const router = express.Router();

// more specific route first
router.get("/payment/:paymentId", getInvoiceForPayment);

// generic booking-based invoice
router.get("/:bookingId", getInvoiceForBooking);

module.exports = router;
