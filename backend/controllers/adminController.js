// controllers/adminController.js
const User = require("../models/User");

// GET /api/admin/users
// query: type=customer|worker, search, state, district, serviceType
exports.getUsers = async (req, res, next) => {
  try {
    const { type, search, state, district, serviceType } = req.query;

    if (!type || !["customer", "worker"].includes(type)) {
      return res
        .status(400)
        .json({ message: "type must be 'customer' or 'worker'" });
    }

    const filter = { role: type }; // important: filter by role

    // generic search on name / email / mobile
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [{ name: regex }, { email: regex }, { mobile: regex }];
    }

    if (state) {
      filter.state = state;
    }
    if (district) {
      filter.district = district;
    }

    // only for workers
    if (type === "worker" && serviceType) {
      filter.serviceType = serviceType;
    }

    const users = await User.find(filter).sort({ createdAt: -1 }).lean();

    res.json(users);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/admin/users/:id
exports.deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { type } = req.query;

    if (!type || !["customer", "worker"].includes(type)) {
      return res
        .status(400)
        .json({ message: "type must be 'customer' or 'worker'" });
    }

    // ensure we only delete in that role
    const deleted = await User.findOneAndDelete({ _id: id, role: type });
    if (!deleted) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ message: "User deleted" });
  } catch (err) {
    next(err);
  }
};


exports.getFilterOptions = async (req, res, next) => {
  try {
    const states = await User.distinct("state");
    const districts = await User.distinct("district");
    const serviceTypes = await User.distinct("serviceType", { role: "worker" });

    res.json({
      states: states.filter(Boolean),
      districts: districts.filter(Boolean),
      serviceTypes: serviceTypes.filter(Boolean),
    });
  } catch (err) {
    next(err);
  }
};