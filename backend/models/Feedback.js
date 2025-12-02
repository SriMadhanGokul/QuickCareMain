// models/Feedback.js
const mongoose = require("mongoose");

const feedbackSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
      unique: true, // 1 feedback per booking
    },
    // who gave the feedback
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // or "Customer" if that's your model name
      required: true,
    },
    // feedback about which worker
    worker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Worker", // or "User" if workers are also in users collection
      required: true,
    },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Feedback", feedbackSchema);
