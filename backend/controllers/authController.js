// controllers/authController.js
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { jwtSecret, jwtExpiresIn } = require("../config/env");

// helper
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    jwtSecret,
    { expiresIn: jwtExpiresIn }
  );
};

// POST /api/auth/customer/signup
exports.customerSignup = async (req, res, next) => {
  try {
    const { name, email, mobile, password, address, city, state, district } =
      req.body;

    if (
      !name ||
      !email ||
      !mobile ||
      !password ||
      !address ||
      !city ||
      !state ||
      !district
    ) {
      return res
        .status(400)
        .json({ message: "All required fields must be filled" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const user = await User.create({
      role: "customer",
      name,
      email,
      mobile,
      password,
      address,
      city,
      state,
      district,
    });

    const token = generateToken(user);

    res.status(201).json({
      message: "Customer registered successfully",
      token,
      user: {
        id: user._id,
        role: user.role,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        address: user.address,
        city: user.city,
        state: user.state,
        district: user.district,
      },
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/worker/signup
exports.workerSignup = async (req, res, next) => {
  try {
    const {
      name,
      email,
      mobile,
      password,
      address,
      city,
      state,
      district,
      aadhar,
      pan,
      serviceType,
    } = req.body;

    if (
      !name ||
      !email ||
      !mobile ||
      !password ||
      !address ||
      !city ||
      !state ||
      !district ||
      !aadhar ||
      !pan ||
      !serviceType
    ) {
      return res
        .status(400)
        .json({ message: "All required fields must be filled" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const user = await User.create({
      role: "worker",
      name,
      email,
      mobile,
      password,
      address,
      city,
      state,
      district,
      aadhar,
      pan,
      serviceType,
    });

    const token = generateToken(user);

    res.status(201).json({
      message: "Worker registered successfully",
      token,
      user: {
        id: user._id,
        role: user.role,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        address: user.address,
        city: user.city,
        state: user.state,
        district: user.district,
        serviceType: user.serviceType,
        aadhar: user.aadhar,
        pan: user.pan,
      },
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/customer/login
exports.customerLogin = async (req, res, next) => {
  try {
    const { emailOrMobile, password } = req.body;

    if (!emailOrMobile || !password) {
      return res
        .status(400)
        .json({ message: "Email/mobile and password required" });
    }

    const user = await User.findOne({
      role: "customer",
      $or: [{ email: emailOrMobile }, { mobile: emailOrMobile }],
    });

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = generateToken(user);

    res.json({
      message: "Customer login successful",
      token,
      user: {
        id: user._id,
        role: user.role,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        address: user.address,
        city: user.city,
        state: user.state,
        district: user.district,
      },
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/worker/login
exports.workerLogin = async (req, res, next) => {
  try {
    const { emailOrMobile, password } = req.body;

    if (!emailOrMobile || !password) {
      return res
        .status(400)
        .json({ message: "Email/mobile and password required" });
    }

    const user = await User.findOne({
      role: "worker",
      $or: [{ email: emailOrMobile }, { mobile: emailOrMobile }],
    });

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = generateToken(user);

    res.json({
      message: "Worker login successful",
      token,
      user: {
        id: user._id,
        role: user.role,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        address: user.address,
        city: user.city,
        state: user.state,
        district: user.district,
        serviceType: user.serviceType,
        aadhar: user.aadhar,
        pan: user.pan,
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/me  (for both roles)
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    res.json(user);
  } catch (err) {
    next(err);
  }
};


exports.getWorkerProfile = async (req, res) => {
  try {
    const { workerId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(workerId)) {
      return res.status(400).json({ message: "Invalid worker id" });
    }

    const user = await User.findById(workerId)
      .select(
        "name mobile email address state district pan aadhar serviceType isOnline"
      )
      .lean();

    if (!user) {
      return res.status(404).json({ message: "Worker not found" });
    }

    return res.json({
      id: user._id,
      name: user.name || "",
      mobile: user.mobile || "",
      email: user.email || "",
      address: user.address || "",
      state: user.state || "",
      district: user.district || "",
      pan: user.pan || "",
      aadhar: user.aadhar || "",
      skills: user.serviceType || "",
      status: user.isOnline ? "Online" : "Offline",
    });
  } catch (err) {
    console.error("getWorkerProfile error >>>", err);
    return res.status(500).json({ message: "Server error loading profile" });
  }
};
