// routes/bookingRoutes.js
const express = require("express");
const {
  createBooking,
  getBookingsForCustomer,
  getAllBookingsForCustomer,
  getBookingsForWorker,
  acceptBooking,
  completeBooking,
  markBookingPaid,
} = require("../controllers/bookingController");

const router = express.Router();

// create booking
router.post("/", createBooking);

// customer routes
router.get("/customer/all", getAllBookingsForCustomer);
router.get("/customer/:customerId", getBookingsForCustomer);

// worker routes
router.get("/worker/:workerId", getBookingsForWorker);
router.patch("/:bookingId/accept", acceptBooking);
router.patch("/:bookingId/complete", completeBooking);

// payment route (used by web + app)
router.patch("/:bookingId/mark-paid", markBookingPaid);

module.exports = router;
