// models/Booking.js
const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    // customer info
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false, // set true if you always attach customer
    },
    customerName: { type: String, required: false },

    // service info
    serviceId: { type: String, required: true },
    serviceName: { type: String, required: true },

    // booking details
    date: { type: String, required: true },
    time: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    district: { type: String, required: true },

    // worker info
    worker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
    workerId: { type: String }, // convenience for queries
    workerServiceType: { type: String },

    // booking lifecycle
    status: {
      type: String,
      enum: ["pending", "accepted", "completed", "cancelled"],
      default: "pending",
    },

    // payment flags
    hasPayment: { type: Boolean, default: false }, // worker submitted payment details
    paid: { type: Boolean, default: false }, // customer actually paid

    paymentInfo: {
      razorpayPaymentId: { type: String },
      razorpayOrderId: { type: String },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Booking", bookingSchema);
