const Order   = require("../models/Order.model");
const Product = require("../models/Product.model");
const { sendOrderConfirmEmail, sendStatusUpdateEmail } = require("../utils/email");

// POST /api/orders  — place order (user or guest)
exports.placeOrder = async (req, res, next) => {
  try {
    const { items, shippingAddress, payment, guestInfo } = req.body;

    // Reject empty carts and bad quantities (a negative quantity would lower the total and add stock)
    if (!Array.isArray(items) || items.length === 0)
      return res.status(400).json({ success: false, message: "Your cart is empty" });
    if (!payment?.method)
      return res.status(400).json({ success: false, message: "Payment method is required" });
    for (const item of items) {
      if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 20)
        return res.status(400).json({ success: false, message: "Quantity must be a whole number from 1 to 20" });
    }

    // Validate stock & lock price from DB (never trust client price)
    let subtotal = 0;
    const validatedItems = [];

    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) return res.status(404).json({ success: false, message: `Product not found: ${item.product}` });

      const variant = product.variants.find((v) => v.size === item.size);
      if (variant && variant.stock < item.quantity)
        return res.status(400).json({ success: false, message: `Insufficient stock for ${product.name} (${item.size})` });

      // Deduct stock
      if (variant) variant.stock -= item.quantity;
      product.totalSold += item.quantity;
      await product.save();

      const linePrice = product.price;
      subtotal += linePrice * item.quantity;

      validatedItems.push({
        product:  product._id,
        name:     product.name,
        image:    product.images?.[0]?.url || "",
        price:    linePrice,
        size:     item.size,
        color:    item.color,
        quantity: item.quantity,
      });
    }

    const deliveryCharge = subtotal >= 1500 ? 0 : 120;
    const totalAmount    = subtotal + deliveryCharge;

    const orderData = {
      items: validatedItems,
      shippingAddress,
      payment: { method: payment.method, transactionId: payment.transactionId },
      subtotal,
      deliveryCharge,
      totalAmount,
      statusHistory: [{ status: "pending", note: "Order placed" }],
    };

    if (req.user)    orderData.user      = req.user._id;
    else             orderData.guestInfo = guestInfo;

    const order = await Order.create(orderData);

    // Send confirmation email (async — don't block response)
    const emailTo = req.user?.email || guestInfo?.email;
    const emailName = req.user?.name || guestInfo?.name;
    if (emailTo) {
      sendOrderConfirmEmail({
        to: emailTo, name: emailName,
        orderId: order.orderId, items: validatedItems,
        total: totalAmount, paymentMethod: payment.method,
      }).catch(console.error);
    }

    res.status(201).json({ success: true, order });
  } catch (err) { next(err); }
};

// GET /api/orders/my  (protected user — own orders)
exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id, isDeleted: false })
      .sort("-createdAt")
      .populate("items.product", "name images");
    res.json({ success: true, orders });
  } catch (err) { next(err); }
};

// GET /api/orders/:id  (protected — own order or admin)
exports.getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate("items.product", "name images");
    if (!order) return res.status(404).json({ success: false, message: "Order not found." });

    const isOwner = order.user?.toString() === req.user?._id?.toString();
    if (!isOwner && req.user?.role !== "admin")
      return res.status(403).json({ success: false, message: "Access denied." });

    res.json({ success: true, order });
  } catch (err) { next(err); }
};

// PATCH /api/orders/:id/status  (admin)
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status, note, trackingId, courier } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: "Order not found." });

    order.status = status;
    if (trackingId) order.trackingId = trackingId;
    if (courier)    order.courier    = courier;
    order.statusHistory.push({ status, note: note || "" });

    // Mark payment as paid on delivery confirmation
    if (status === "delivered" && order.payment.method === "cod") {
      order.payment.status = "paid";
      order.payment.paidAt = new Date();
    }

    await order.save();

    // Email notification
    const emailTo = (await require("../models/User.model").findById(order.user))?.email || order.guestInfo?.email;
    const emailName = order.shippingAddress.fullName;
    if (emailTo && ["confirmed","shipped","delivered","cancelled"].includes(status)) {
      sendStatusUpdateEmail({ to: emailTo, name: emailName, orderId: order.orderId, status, trackingId })
        .catch(console.error);
    }

    res.json({ success: true, order });
  } catch (err) { next(err); }
};

// PATCH /api/orders/:id/cancel  (user can cancel if still pending)
exports.cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: "Order not found." });
    if (order.user?.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: "Not your order." });
    if (!["pending", "confirmed"].includes(order.status))
      return res.status(400).json({ success: false, message: "Order cannot be cancelled at this stage." });

    order.status       = "cancelled";
    order.cancelReason = req.body.reason || "Cancelled by customer";
    order.statusHistory.push({ status: "cancelled", note: order.cancelReason });
    await order.save();

    res.json({ success: true, message: "Order cancelled." });
  } catch (err) { next(err); }
};
