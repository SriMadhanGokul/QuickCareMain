// routes/adminRoutes.js
const express = require("express");
const {
  getUsers,
  deleteUser,
  getFilterOptions,
} = require("../controllers/adminController");

const router = express.Router();

router.get("/users", getUsers);
router.delete("/users/:id", deleteUser);
router.get("/filters", getFilterOptions);

module.exports = router;
