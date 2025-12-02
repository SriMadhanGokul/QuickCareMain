// controllers/invoiceController.js
const Booking = require("../models/Booking");
const WorkerPayment = require("../models/WorkerPayment");

// GET /api/invoices/:bookingId
exports.getInvoiceForBooking = async (req, res, next) => {
  try {
    const { bookingId } = req.params;

    const booking = await Booking.findById(bookingId).lean();
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const payment = await WorkerPayment.findOne({
      booking: booking._id,
    }).lean();

    if (!payment) {
      return res
        .status(404)
        .json({ message: "Payment details not found for this booking" });
    }

    const invoice = {
      service: payment.service || booking.serviceName,
      customer: payment.customer || booking.customerName || "Customer",
      date: payment.date || booking.date,
      time: payment.time || booking.time,
      address: payment.address || booking.address,
      hoursWorked: payment.hoursWorked,
      labourCharge: payment.labourCharge,
      materials: payment.materials || [],
      materialsTotal: payment.materialsTotal,
      total: payment.total,
      paid: !!booking.paid,
      paymentInfo: booking.paymentInfo || null,
    };

    res.json(invoice);
  } catch (err) {
    next(err);
  }
};

// GET /api/invoices/payment/:paymentId
exports.getInvoiceForPayment = async (req, res, next) => {
  try {
    const { paymentId } = req.params;

    const payment = await WorkerPayment.findById(paymentId).lean();
    if (!payment) {
      return res.status(404).json({ message: "Payment details not found" });
    }

    const booking = await Booking.findById(payment.booking).lean();
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const invoice = {
      service: payment.service || booking.serviceName,
      customer: payment.customer || booking.customerName || "Customer",
      date: payment.date || booking.date,
      time: payment.time || booking.time,
      address: payment.address || booking.address,
      hoursWorked: payment.hoursWorked,
      labourCharge: payment.labourCharge,
      materials: payment.materials || [],
      materialsTotal: payment.materialsTotal,
      total: payment.total,
      paid: !!booking.paid,
      paymentInfo: booking.paymentInfo || null,
    };

    res.json(invoice);
  } catch (err) {
    next(err);
  }
};
