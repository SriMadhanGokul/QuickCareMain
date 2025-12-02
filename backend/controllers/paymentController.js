// controllers/paymentController.js
const mongoose = require("mongoose");
const Booking = require("../models/Booking");
const WorkerPayment = require("../models/WorkerPayment");
const Razorpay = require("razorpay");
const crypto = require("crypto");

// ---------------- Worker payment (from worker app) ----------------

// POST /api/payments/worker
exports.createWorkerPayment = async (req, res, next) => {
  try {
    const {
      jobId,
      service,
      customer,
      date,
      time,
      address,
      hoursWorked,
      labourCharge,
      materials,
      materialsTotal,
      total,
    } = req.body;

    if (
      !jobId ||
      !service ||
      !customer ||
      !date ||
      !time ||
      !address ||
      hoursWorked == null ||
      labourCharge == null ||
      materialsTotal == null ||
      total == null
    ) {
      return res
        .status(400)
        .json({ message: "All required payment fields must be provided" });
    }

    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({ message: "Invalid jobId (booking id)" });
    }

    const booking = await Booking.findById(jobId);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found for jobId" });
    }

    // prevent duplicate payment
    const existing = await WorkerPayment.findOne({ booking: booking._id });
    if (existing) {
      return res
        .status(400)
        .json({ message: "Payment already recorded for this job" });
    }

    const payment = await WorkerPayment.create({
      booking: booking._id,
      jobId,
      service,
      customer,
      date,
      time,
      address,
      hoursWorked,
      labourCharge,
      materials: (materials || []).map((m) => ({
        name: m.name,
        quantity: m.quantity,
        rate: m.rate,
        lineTotal: m.lineTotal,
      })),
      materialsTotal,
      total,
    });

    booking.hasPayment = true;
    await booking.save();

    res.status(201).json({
      message: "Worker payment saved successfully",
      payment,
    });
  } catch (err) {
    next(err);
  }
};

// ---------------- Razorpay setup ----------------

let razorpay = null;

function getRazorpayInstance() {
  if (razorpay) return razorpay;

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    console.error("Razorpay env missing", {
      RAZORPAY_KEY_ID: keyId,
      RAZORPAY_KEY_SECRET: keySecret ? "***set***" : undefined,
    });
    throw new Error(
      "RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET is not set in environment"
    );
  }

  razorpay = new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });

  return razorpay;
}

// POST /api/payments/create-razorpay-order
// body: { amount, bookingId }
exports.createRazorpayOrder = async (req, res, next) => {
  try {
    const { amount, bookingId } = req.body;

    if (!amount || !bookingId) {
      return res
        .status(400)
        .json({ message: "amount and bookingId are required" });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const instance = getRazorpayInstance();

    // amount in rupees -> paise
    const amountInPaise = Math.round(Number(amount) * 100);

    const options = {
      amount: amountInPaise,
      currency: "INR",
      receipt: `receipt_booking_${bookingId}`,
      notes: {
        bookingId: bookingId.toString(),
      },
    };

    const order = await instance.orders.create(options);

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    console.error("createRazorpayOrder error >>>", err);
    next(err);
  }
};

// verify Razorpay signature
exports.verifyRazorpaySignature = (
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature
) => {
  const payload = `${razorpayOrderId}|${razorpayPaymentId}`;
  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "")
    .update(payload)
    .digest("hex");
  return expectedSignature === razorpaySignature;
};
