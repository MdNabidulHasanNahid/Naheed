const router = require("express").Router();
const ctrl   = require("../controllers/product.controller");
const { protect, adminOnly } = require("../middleware/auth.middleware");
const { uploadProduct } = require("../config/cloudinary");

// Public
router.get("/",     ctrl.getProducts);
router.get("/:slug", ctrl.getProduct);

// Protected user
router.post("/:id/reviews", protect, ctrl.addReview);

// Admin
router.post("/",    protect, adminOnly, uploadProduct.array("images", 5), ctrl.createProduct);
router.patch("/:id", protect, adminOnly, ctrl.updateProduct);
router.delete("/:id", protect, adminOnly, ctrl.deleteProduct);

module.exports = router;
