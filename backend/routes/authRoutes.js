const express = require("express");
const {
  customerSignup,
  workerSignup,
  customerLogin,
  workerLogin,
  getMe,
  getWorkerProfile,
} = require("../controllers/authController");
const auth = require("../middlewares/authMiddleware");

const router = express.Router();

// Signup
router.post("/customer/signup", customerSignup);
router.post("/worker/signup", workerSignup);

// Login
router.post("/customer/login", customerLogin);
router.post("/worker/login", workerLogin);

// Current logged-in user for both apps
router.get("/me", auth, getMe);
router.get("/worker/:workerId", getWorkerProfile);

module.exports = router;
