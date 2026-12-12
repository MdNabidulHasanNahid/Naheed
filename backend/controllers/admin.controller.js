const Order   = require("../models/Order.model");
const Product = require("../models/Product.model");
const User    = require("../models/User.model");

// GET /api/admin/dashboard?range=7|30|90
exports.getDashboard = async (req, res, next) => {
  try {
    const days  = parseInt(req.query.range) || 30;
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    // --- Revenue & orders summary ---
    const [summary] = await Order.aggregate([
      { $match: { createdAt: { $gte: since }, isDeleted: false, status: { $ne: "cancelled" } } },
      { $group: {
          _id: null,
          totalRevenue: { $sum: "$totalAmount" },
          totalOrders:  { $sum: 1 },
          avgOrderValue:{ $avg: "$totalAmount" },
      }},
    ]);

    // --- Daily revenue for graph ---
    const dailyRevenue = await Order.aggregate([
      { $match: { createdAt: { $gte: since }, isDeleted: false, status: { $ne: "cancelled" } } },
      { $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          revenue: { $sum: "$totalAmount" },
          orders:  { $sum: 1 },
      }},
      { $sort: { _id: 1 } },
    ]);

    // --- Top products ---
    const topProducts = await Product.find()
      .select("name totalSold price images")
      .sort("-totalSold")
      .limit(5);

    // --- Category breakdown ---
    const categoryBreakdown = await Order.aggregate([
      { $match: { createdAt: { $gte: since }, status: { $ne: "cancelled" } } },
      { $unwind: "$items" },
      { $lookup: { from: "products", localField: "items.product", foreignField: "_id", as: "prod" } },
      { $unwind: "$prod" },
      { $group: { _id: "$prod.category", revenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } }, count: { $sum: "$items.quantity" } } },
      { $sort: { revenue: -1 } },
    ]);

    // --- Recent orders ---
    const recentOrders = await Order.find({ isDeleted: false })
      .sort("-createdAt").limit(10)
      .populate("user", "name email");

    // --- Pending / to-ship counts ---
    const [statusCounts] = await Order.aggregate([
      { $match: { isDeleted: false } },
      { $group: {
          _id: null,
          pending:    { $sum: { $cond: [{ $eq: ["$status","pending"]   }, 1, 0] } },
          confirmed:  { $sum: { $cond: [{ $eq: ["$status","confirmed"] }, 1, 0] } },
          shipped:    { $sum: { $cond: [{ $eq: ["$status","shipped"]   }, 1, 0] } },
          delivered:  { $sum: { $cond: [{ $eq: ["$status","delivered"] }, 1, 0] } },
          cancelled:  { $sum: { $cond: [{ $eq: ["$status","cancelled"] }, 1, 0] } },
      }},
    ]);

    const totalUsers    = await User.countDocuments({ role: "user" });
    const totalProducts = await Product.countDocuments({ isPublished: true });

    res.json({
      success: true,
      data: {
        summary:  summary || { totalRevenue: 0, totalOrders: 0, avgOrderValue: 0 },
        dailyRevenue,
        topProducts,
        categoryBreakdown,
        recentOrders,
        statusCounts: statusCounts || {},
        totalUsers,
        totalProducts,
      },
    });
  } catch (err) { next(err); }
};

// GET /api/admin/orders  — all orders with filters
exports.getAllOrders = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20, search } = req.query;
    const filter = { isDeleted: false };
    if (status) filter.status = status;
    if (search) filter.orderId = { $regex: search, $options: "i" };

    const total  = await Order.countDocuments(filter);
    const orders = await Order.find(filter)
      .sort("-createdAt")
      .skip((page - 1) * +limit).limit(+limit)
      .populate("user", "name email phone");

    res.json({ success: true, total, orders });
  } catch (err) { next(err); }
};
