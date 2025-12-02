// controllers/feedbackController.js
const Feedback = require("../models/Feedback");
const Booking = require("../models/Booking");

// POST /api/feedback
// body: { bookingId, rating, comment }
exports.createFeedback = async (req, res, next) => {
  try {
    const { bookingId, rating, comment } = req.body;

    if (!bookingId || !rating) {
      return res
        .status(400)
        .json({ message: "bookingId and rating are required" });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // prevent duplicate feedback per booking
    const existing = await Feedback.findOne({ booking: booking._id });
    if (existing) {
      return res
        .status(400)
        .json({ message: "Feedback already submitted for this booking" });
    }

    const feedback = await Feedback.create({
      booking: booking._id,
      customer: booking.customer, // customer id from booking
      worker: booking.worker, // worker id from booking
      rating,
      comment: comment || "",
    });

    res.status(201).json({ message: "Feedback saved", feedback });
  } catch (err) {
    next(err);
  }
};
