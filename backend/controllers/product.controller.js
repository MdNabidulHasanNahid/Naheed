const Product   = require("../models/Product.model");
const { cloudinary } = require("../config/cloudinary");

// GET /api/products — list with filter, search, sort, pagination
exports.getProducts = async (req, res, next) => {
  try {
    const {
      search, category, minPrice, maxPrice,
      inStock, sort = "-createdAt",
      page = 1, limit = 12,
    } = req.query;

    const filter = { isPublished: true };

    // Full-text search via MongoDB Atlas Search
    if (search) {
      const results = await Product.aggregate([
        { $search: { index: "product_search", text: { query: search, path: ["name", "description", "tags"], fuzzy: {} } } },
        { $match: filter },
        { $skip: (page - 1) * +limit },
        { $limit: +limit },
        { $project: { costPrice: 0 } },
      ]);
      return res.json({ success: true, products: results });
    }

    if (category)  filter.category = category;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = +minPrice;
      if (maxPrice) filter.price.$lte = +maxPrice;
    }
    if (inStock === "true") filter["variants.stock"] = { $gt: 0 };

    const total    = await Product.countDocuments(filter);
    const products = await Product.find(filter)
      .select("-costPrice")
      .sort(sort)
      .skip((page - 1) * +limit)
      .limit(+limit);

    res.json({
      success: true,
      total,
      page: +page,
      pages: Math.ceil(total / +limit),
      products,
    });
  } catch (err) { next(err); }
};

// GET /api/products/:slug
exports.getProduct = async (req, res, next) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug, isPublished: true })
      .select("-costPrice")
      .populate("reviews.user", "name");

    if (!product) return res.status(404).json({ success: false, message: "Product not found." });

    // Similar products: same tags, exclude current
    const similar = await Product.find({
      _id: { $ne: product._id },
      tags: { $in: product.tags },
      isPublished: true,
    }).select("name slug price comparePrice images averageRating").limit(4);

    res.json({ success: true, product, similar });
  } catch (err) { next(err); }
};

// POST /api/products  (admin)
exports.createProduct = async (req, res, next) => {
  try {
    const data = { ...req.body };

    // Images uploaded via Multer + Cloudinary
    if (req.files?.length) {
      data.images = req.files.map((f, i) => ({
        url:      f.path,
        publicId: f.filename,
        isDefault: i === 0,
      }));
    }

    // Parse JSON strings from multipart form
    if (typeof data.variants === "string") data.variants = JSON.parse(data.variants);
    if (typeof data.tags     === "string") data.tags     = JSON.parse(data.tags);

    const product = await Product.create(data);
    res.status(201).json({ success: true, product });
  } catch (err) { next(err); }
};

// PATCH /api/products/:id  (admin)
exports.updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true,
    });
    if (!product) return res.status(404).json({ success: false, message: "Product not found." });
    res.json({ success: true, product });
  } catch (err) { next(err); }
};

// DELETE /api/products/:id  (admin)
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: "Product not found." });

    // Delete images from Cloudinary
    for (const img of product.images) {
      if (img.publicId) await cloudinary.uploader.destroy(img.publicId);
    }
    await product.deleteOne();
    res.json({ success: true, message: "Product deleted." });
  } catch (err) { next(err); }
};

// POST /api/products/:id/reviews  (protected user)
exports.addReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: "Product not found." });

    const alreadyReviewed = product.reviews.find(
      (r) => r.user.toString() === req.user._id.toString()
    );
    if (alreadyReviewed)
      return res.status(400).json({ success: false, message: "You have already reviewed this product." });

    product.reviews.push({ user: req.user._id, name: req.user.name, rating: +rating, comment });
    await product.save();
    res.status(201).json({ success: true, message: "Review added." });
  } catch (err) { next(err); }
};
