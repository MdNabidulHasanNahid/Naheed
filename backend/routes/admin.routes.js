const router = require("express").Router();
const ctrl   = require("../controllers/admin.controller");
const { protect, adminOnly } = require("../middleware/auth.middleware");
const User    = require("../models/User.model");

router.use(protect, adminOnly);    // all admin routes require admin token

router.get("/dashboard", ctrl.getDashboard);
router.get("/orders",    ctrl.getAllOrders);

// User management
router.get("/users", async (req, res, next) => {
  try {
    const users = await User.find().sort("-createdAt").select("-password");
    res.json({ success: true, users });
  } catch (err) { next(err); }
});

router.patch("/users/:id/toggle", async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found." });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ success: true, user });
  } catch (err) { next(err); }
});

module.exports = router;
