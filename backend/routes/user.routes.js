const router = require("express").Router();
const User   = require("../models/User.model");
const { protect } = require("../middleware/auth.middleware");

// Update profile
router.patch("/profile", protect, async (req, res, next) => {
  try {
    const { name, phone, addresses } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id, { name, phone, addresses }, { new: true, runValidators: true }
    );
    res.json({ success: true, user });
  } catch (err) { next(err); }
});

// Wishlist toggle
router.post("/wishlist/:productId", protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const pid  = req.params.productId;
    const idx  = user.wishlist.indexOf(pid);
    if (idx > -1) user.wishlist.splice(idx, 1);
    else          user.wishlist.push(pid);
    await user.save();
    res.json({ success: true, wishlist: user.wishlist });
  } catch (err) { next(err); }
});

// Get wishlist
router.get("/wishlist", protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate("wishlist", "name slug price comparePrice images");
    res.json({ success: true, wishlist: user.wishlist });
  } catch (err) { next(err); }
});

module.exports = router;
