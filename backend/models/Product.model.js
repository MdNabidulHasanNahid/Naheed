const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    user:    { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name:    { type: String, required: true },
    rating:  { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true },
  },
  { timestamps: true }
);

const productSchema = new mongoose.Schema(
  {
    name:        { type: String, required: [true, "Product name required"], trim: true },
    slug:        { type: String, unique: true, lowercase: true },
    description: { type: String, required: true },
    brand:       { type: String, required: true },

    category:    {
      type: String,
      required: true,
      enum: ["Women", "Men", "Kids", "Ethnic", "Accessories"],
    },

    tags: [String],   // e.g. ["eid", "silk", "saree"] — used for recommendations

    images: [
      {
        url:       { type: String, required: true },  // Cloudinary URL
        publicId:  { type: String },                  // For deletion
        isDefault: { type: Boolean, default: false },
      },
    ],

    // Variants: each size has its own stock count
    variants: [
      {
        size:     { type: String, required: true },   // XS S M L XL XXL / FREE
        color:    { type: String },
        stock:    { type: Number, default: 0, min: 0 },
        sku:      { type: String },
      },
    ],

    price:        { type: Number, required: true, min: 0 },
    comparePrice: { type: Number },               // Original/MRP price (for discount %)
    costPrice:    { type: Number, select: false }, // Hidden from public API

    isPublished:  { type: Boolean, default: true },
    isFeatured:   { type: Boolean, default: false },

    reviews:       [reviewSchema],
    numReviews:    { type: Number, default: 0 },
    averageRating: { type: Number, default: 0 },

    totalSold:     { type: Number, default: 0 },   // For top-selling sorting
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

// Virtual: total stock across all variants
productSchema.virtual("totalStock").get(function () {
  return this.variants.reduce((sum, v) => sum + v.stock, 0);
});

// Auto-generate slug from name
productSchema.pre("save", function (next) {
  if (this.isModified("name")) {
    this.slug = this.name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
  }
  // Recalculate average rating
  if (this.reviews.length > 0) {
    this.averageRating = this.reviews.reduce((s, r) => s + r.rating, 0) / this.reviews.length;
    this.numReviews = this.reviews.length;
  }
  next();
});

// Atlas Search index is defined separately in MongoDB Atlas UI
// Index name: "product_search"  Fields: name (text), description (text), tags (text)

module.exports = mongoose.model("Product", productSchema);
