const mongoose = require("mongoose");
const bcrypt   = require("bcryptjs");
const validator = require("validator");

const userSchema = new mongoose.Schema(
  {
    name:     { type: String, required: [true, "Name is required"], trim: true },
    email:    {
      type: String, required: [true, "Email is required"],
      unique: true, lowercase: true,
      validate: [validator.isEmail, "Invalid email address"],
    },
    password: { type: String, minlength: 6, select: false },
    phone:    { type: String, trim: true },
    role:     { type: String, enum: ["user", "admin"], default: "user" },
    googleId: { type: String },                   // for Google OAuth

    addresses: [
      {
        label:    { type: String, default: "Home" },  // Home / Office
        fullName: String,
        phone:    String,
        address:  String,
        district: String,
        isDefault: { type: Boolean, default: false },
      },
    ],

    wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" }],

    isVerified: { type: Boolean, default: false },
    isActive:   { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password") || !this.password) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare entered password with hashed
userSchema.methods.matchPassword = async function (entered) {
  return bcrypt.compare(entered, this.password);
};

module.exports = mongoose.model("User", userSchema);
