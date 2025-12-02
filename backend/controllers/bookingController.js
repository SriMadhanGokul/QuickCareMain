// controllers/bookingController.js
const Booking = require("../models/Booking");
const mongoose = require("mongoose");
const { verifyRazorpaySignature } = require("./paymentController");
const WorkerPayment = require("../models/WorkerPayment");

// POST /api/bookings
exports.createBooking = async (req, res, next) => {
  try {
    const {
      customerId,
      customerName,
      serviceId,
      serviceName,
      date,
      time,
      address,
      city,
      state,
      district,
    } = req.body;

    if (
      !serviceId ||
      !serviceName ||
      !date ||
      !time ||
      !address ||
      !city ||
      !state ||
      !district
    ) {
      return res
        .status(400)
        .json({ message: "All booking fields are required" });
    }

    const booking = await Booking.create({
      customer: customerId || undefined,
      customerName: customerName || undefined,
      serviceId,
      serviceName,
      date,
      time,
      address,
      city,
      state,
      district,
      status: "pending",
    });

    res.status(201).json({
      message: "Booking created successfully",
      booking,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/bookings/customer/:customerId
exports.getBookingsForCustomer = async (req, res, next) => {
  try {
    const { customerId } = req.params;
    const bookings = await Booking.find({ customer: customerId }).sort({
      createdAt: -1,
    });
    res.json(bookings);
  } catch (err) {
    next(err);
  }
};

// GET /api/bookings/customer/all?customerId=...
exports.getAllBookingsForCustomer = async (req, res) => {
  try {
    const { customerId } = req.query;

    if (!customerId) {
      return res.status(400).json({ message: "customerId is required" });
    }

    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      return res.status(400).json({ message: "Invalid customerId" });
    }

    const bookings = await Booking.find({
      customer: new mongoose.Types.ObjectId(customerId),
    }).sort({ createdAt: -1 });

    return res.json(bookings);
  } catch (err) {
    console.error("getAllBookingsForCustomer error >>>", err);
    return res
      .status(500)
      .json({ message: "Server error while loading bookings" });
  }
};

// GET /api/bookings/worker/:workerId?serviceType=Cleaning&district=Pune
exports.getBookingsForWorker = async (req, res, next) => {
  try {
    const { workerId } = req.params;
    const { serviceType, district } = req.query;

    if (!serviceType || !district) {
      return res
        .status(400)
        .json({ message: "serviceType and district are required" });
    }

    const bookings = await Booking.find({
      serviceName: serviceType,
      district,
      status: { $in: ["pending", "accepted", "completed", "cancelled"] },
    })
      .sort({ createdAt: -1 })
      .lean();

    const workerBookingIds = bookings
      .filter(
        (b) => b.workerId && b.workerId.toString() === workerId.toString()
      )
      .map((b) => b._id);

    const payments = await WorkerPayment.find({
      booking: { $in: workerBookingIds },
    })
      .select("booking total")
      .lean();

    const paymentByBooking = new Map();
    payments.forEach((p) => {
      paymentByBooking.set(p.booking.toString(), p.total || 0);
    });

    const mapped = bookings
      .map((b) => {
        let status;

        if (b.workerId && b.workerId.toString() === workerId.toString()) {
          status = b.status;
        } else if (b.status === "pending") {
          status = "available";
        } else {
          return null;
        }

        const total = paymentByBooking.get(b._id.toString()) || 0;

        return {
          _id: b._id,
          serviceName: b.serviceName,
          serviceId: b.serviceId,
          date: b.date,
          time: b.time,
          address: b.address,
          district: b.district,
          customerName: b.customerName || "Customer",
          status,
          paid: !!b.paid,
          total,
        };
      })
      .filter(Boolean);

    res.json(mapped);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/bookings/:bookingId/accept
exports.acceptBooking = async (req, res, next) => {
  try {
    const { bookingId } = req.params;
    const { workerId, serviceType } = req.body;

    if (!workerId || !serviceType) {
      return res
        .status(400)
        .json({ message: "workerId and serviceType are required" });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.status !== "pending") {
      return res
        .status(400)
        .json({ message: "Booking is no longer available" });
    }

    booking.status = "accepted";
    booking.worker = new mongoose.Types.ObjectId(workerId);
    booking.workerId = workerId;
    booking.workerServiceType = serviceType;

    await booking.save();

    res.json({ message: "Job accepted", booking });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/bookings/:bookingId/complete
// PATCH /api/bookings/:bookingId/complete
exports.completeBooking = async (req, res, next) => {
  try {
    const { bookingId } = req.params;
    const { workerId } = req.body;

    if (!workerId) {
      return res.status(400).json({ message: "workerId is required" });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.status !== "accepted") {
      return res
        .status(400)
        .json({ message: "Only accepted bookings can be completed" });
    }

    if (booking.workerId?.toString() !== workerId.toString()) {
      return res
        .status(403)
        .json({ message: "You are not assigned to this booking" });
    }

    // mark as completed
    booking.status = "completed";
    await booking.save();

    res.json({ message: "Job marked as completed", booking });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/bookings/:bookingId/mark-paid
exports.markBookingPaid = async (req, res, next) => {
  try {
    const { bookingId } = req.params;
    const { paid, razorpayPaymentId, razorpayOrderId, razorpaySignature } =
      req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Verify Razorpay Signature if present
    if (
      razorpayOrderId &&
      razorpayPaymentId &&
      razorpaySignature &&
      !verifyRazorpaySignature(
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature
      )
    ) {
      return res.status(400).json({ message: "Invalid Razorpay signature" });
    }

    booking.paid = !!paid;
    booking.paymentInfo = {
      method: "razorpay",
      razorpayPaymentId,
      razorpayOrderId,
      razorpaySignature,
    };

    // Automatically set as 'completed' if accepted and now paid.
    if (booking.status === "accepted" && paid) {
      booking.status = "completed";
    }

    await booking.save();

    res.json({ message: "Booking marked as paid", booking });
  } catch (err) {
    next(err);
  }
};


