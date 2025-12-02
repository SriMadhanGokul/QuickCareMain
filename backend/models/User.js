// backend/models/User.js
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const USER_ROLES = ["customer", "worker"];

const userSchema = new mongoose.Schema(
  {
    role: { type: String, enum: USER_ROLES, required: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    mobile: { type: String, required: true },
    password: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    district: { type: String, required: true },
    aadhar: { type: String },
    pan: { type: String },
    serviceType: { type: String },
  },
  { timestamps: true }
);

// IMPORTANT: pre hook must receive `next`
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  } catch (err) {
    console.log(err);
  }
});

// instance method
userSchema.methods.matchPassword = function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
