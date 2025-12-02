// models/WorkerPayment.js
const mongoose = require("mongoose");

const materialSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    quantity: { type: Number, required: true },
    rate: { type: Number, required: true },
    lineTotal: { type: Number, required: true },
  },
  { _id: false }
);

const workerPaymentSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
    },
    jobId: { type: String, required: true }, // same as booking _id string
    service: { type: String, required: true },
    customer: { type: String, required: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    address: { type: String, required: true },

    hoursWorked: { type: Number, required: true },
    labourCharge: { type: Number, required: true },

    materials: [materialSchema],
    materialsTotal: { type: Number, required: true },
    total: { type: Number, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("WorkerPayment", workerPaymentSchema);
