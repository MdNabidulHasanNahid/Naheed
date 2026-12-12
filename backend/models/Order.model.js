const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String, unique: true }, // e.g. NHD-2025-08741

    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // null = guest order
    guestInfo: {
      name:  String,
      email: String,
      phone: String,
    },

    items: [
      {
        product:   { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
        name:      { type: String, required: true },
        image:     { type: String },
        price:     { type: Number, required: true },
        size:      { type: String },
        color:     { type: String },
        quantity:  { type: Number, required: true, min: 1 },
      },
    ],

    shippingAddress: {
      fullName: { type: String, required: true },
      phone:    { type: String, required: true },
      address:  { type: String, required: true },
      district: { type: String, required: true },
      note:     { type: String },
    },

    payment: {
      method:        { type: String, enum: ["cod", "bkash", "nagad", "sslcommerz", "card"], required: true },
      status:        { type: String, enum: ["pending", "paid", "failed", "refunded"], default: "pending" },
      transactionId: { type: String },   // bKash/Nagad TXN ID
      paidAt:        { type: Date },
    },

    // Pricing breakdown
    subtotal:      { type: Number, required: true },
    deliveryCharge: { type: Number, default: 0 },
    discount:      { type: Number, default: 0 },
    totalAmount:   { type: Number, required: true },

    // Order lifecycle
    status: {
      type: String,
      enum: ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "returned"],
      default: "pending",
    },

    trackingId:   { type: String },  // Steadfast / Pathao tracking ID
    courier:      { type: String },  // e.g. "steadfast", "pathao"

    statusHistory: [
      {
        status:    String,
        note:      String,
        updatedAt: { type: Date, default: Date.now },
      },
    ],

    cancelReason: { type: String },
    isDeleted:    { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Auto-generate Order ID: NHD-2025-XXXXX
orderSchema.pre("save", async function (next) {
  if (!this.orderId) {
    const year  = new Date().getFullYear();
    const count = await mongoose.model("Order").countDocuments();
    this.orderId = `NHD-${year}-${String(count + 1).padStart(5, "0")}`;
  }
  next();
});

module.exports = mongoose.model("Order", orderSchema);
