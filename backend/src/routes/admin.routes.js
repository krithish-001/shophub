/**
 * @file routes/admin.routes.js
 */
const router = require('express').Router();
const { protect, restrictTo } = require('../middleware/auth');
const mongoose = require('mongoose');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const AppError = require('../utils/AppError');

router.use(protect, restrictTo('admin'));

// ─── Dashboard Analytics ──────────────────────────────────────────────────────
router.get('/dashboard', async (req, res) => {
  const now = new Date();
  const thirtyDaysAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);

  const [
    totalUsers, newUsersThisMonth, totalProducts, pendingProducts,
    totalOrders, pendingOrders, revenueData, orderStatusBreakdown,
    topSellingProducts, recentOrders, totalRevenue, lowStockProducts
  ] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    User.countDocuments({ role: 'user', createdAt: { $gte: thirtyDaysAgo } }),
    Product.countDocuments(),
    Product.countDocuments({ status: 'pending_approval' }),
    Order.countDocuments(),
    Order.countDocuments({ status: { $in: ['placed', 'confirmed'] } }),
    Order.aggregate([
      { $match: { 'payment.status': 'paid', createdAt: { $gte: thirtyDaysAgo } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, revenue: { $sum: '$pricing.total' }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Product.find({ status: 'active' }).sort({ soldCount: -1 }).limit(5).select('name price soldCount images ratings'),
    Order.find().sort({ createdAt: -1 }).limit(10).populate('user', 'name email').lean(),
    Order.aggregate([{ $match: { 'payment.status': 'paid' } }, { $group: { _id: null, total: { $sum: '$pricing.total' } } }]),
    Product.find({ stock: { $lte: 10, $gt: 0 }, status: 'active' }).limit(10).select('name stock images'),
  ]);

  res.json({
    success: true,
    dashboard: {
      stats: {
        totalUsers, newUsersThisMonth,
        totalProducts, pendingProducts,
        totalOrders, pendingOrders,
        totalRevenue: totalRevenue[0]?.total || 0,
      },
      revenueData,
      orderStatusBreakdown,
      topSellingProducts,
      recentOrders,
      lowStockProducts,
    },
  });
});

// ─── User Management ──────────────────────────────────────────────────────────
router.get('/users', async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  if (req.query.search) filter.$or = [{ name: new RegExp(req.query.search, 'i') }, { email: new RegExp(req.query.search, 'i') }];

  const [users, total] = await Promise.all([
    User.find(filter).select('-password').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    User.countDocuments(filter),
  ]);
  res.json({ success: true, users, total });
});

router.put('/users/:id/status', async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) return next(new AppError('User not found', 404));
  user.isActive = req.body.isActive;
  await user.save({ validateBeforeSave: false });
  res.json({ success: true, message: `User ${req.body.isActive ? 'activated' : 'deactivated'}` });
});

router.put('/users/:id/role', async (req, res, next) => {
  const user = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true });
  if (!user) return next(new AppError('User not found', 404));
  res.json({ success: true, user });
});

// ─── Seller Management ────────────────────────────────────────────────────────
router.get('/sellers', async (req, res) => {
  const SellerProfile = mongoose.model('SellerProfile');
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  const sellers = await SellerProfile.find(filter).populate('user', 'name email createdAt').sort({ createdAt: -1 });
  res.json({ success: true, sellers });
});

router.put('/sellers/:id/approve', async (req, res, next) => {
  const SellerProfile = mongoose.model('SellerProfile');
  const profile = await SellerProfile.findById(req.params.id).populate('user');
  if (!profile) return next(new AppError('Seller profile not found', 404));

  profile.status = 'approved';
  profile.approvedAt = new Date();
  profile.approvedBy = req.user._id;
  await profile.save();

  // Update user role to seller
  await User.findByIdAndUpdate(profile.user._id, { role: 'seller' });
  res.json({ success: true, message: 'Seller approved successfully' });
});

router.put('/sellers/:id/reject', async (req, res, next) => {
  const SellerProfile = mongoose.model('SellerProfile');
  const profile = await SellerProfile.findByIdAndUpdate(req.params.id,
    { status: 'rejected', rejectionReason: req.body.reason },
    { new: true }
  );
  if (!profile) return next(new AppError('Seller not found', 404));
  res.json({ success: true, message: 'Seller rejected' });
});

// ─── Product Management ───────────────────────────────────────────────────────
router.get('/products', async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = 20;
  const filter = {};
  if (req.query.status) filter.status = req.query.status;

  const [products, total] = await Promise.all([
    Product.find(filter).populate('seller', 'name email').populate('category', 'name')
      .sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Product.countDocuments(filter),
  ]);
  res.json({ success: true, products, total });
});

router.put('/products/:id/approve', async (req, res, next) => {
  const product = await Product.findByIdAndUpdate(req.params.id, { status: 'active' }, { new: true });
  if (!product) return next(new AppError('Product not found', 404));
  res.json({ success: true, message: 'Product approved', product });
});

router.put('/products/:id/reject', async (req, res, next) => {
  const product = await Product.findByIdAndUpdate(req.params.id,
    { status: 'rejected', rejectionReason: req.body.reason }, { new: true }
  );
  if (!product) return next(new AppError('Product not found', 404));
  res.json({ success: true, message: 'Product rejected' });
});

router.put('/products/:id/feature', async (req, res, next) => {
  const product = await Product.findByIdAndUpdate(req.params.id,
    { isFeatured: req.body.isFeatured }, { new: true }
  );
  if (!product) return next(new AppError('Product not found', 404));
  res.json({ success: true, product });
});

module.exports = router;
