const router = require("express").Router();
const ctrl   = require("../controllers/order.controller");
const { protect, adminOnly } = require("../middleware/auth.middleware");

router.post("/",           ctrl.placeOrder);          // guest or user
router.get("/my",          protect, ctrl.getMyOrders);
router.get("/:id",         protect, ctrl.getOrder);
router.patch("/:id/cancel", protect, ctrl.cancelOrder);
router.patch("/:id/status", protect, adminOnly, ctrl.updateOrderStatus);

module.exports = router;
