const dotenv = require("dotenv");
dotenv.config();

module.exports = {
  port: process.env.PORT || 5000,
  mongoUri: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/quick_service",
  jwtSecret:
    process.env.JWT_SECRET ||
    "1469937da9b681b39e22847426253ebd809b2dc004031bca35f3c41986abf177",
  jwtExpiresIn: "7d",
};
