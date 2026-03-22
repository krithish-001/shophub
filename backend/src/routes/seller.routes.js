/**
 * @file routes/seller.routes.js
 */
const router = require('express').Router();
const { protect, restrictTo } = require('../middleware/auth');
const mongoose = require('mongoose');
const AppError = require('../utils/AppError');
const Order = require('../models/Order');
const Product = require('../models/Product');

router.use(protect);

// Register as seller
router.post('/register', async (req, res, next) => {
  const SellerProfile = mongoose.model('SellerProfile');
  const existing = await SellerProfile.findOne({ user: req.user._id });
  if (existing) return next(new AppError('Seller profile already exists', 400));
  const profile = await SellerProfile.create({ user: req.user._id, ...req.body });
  res.status(201).json({ success: true, message: 'Seller application submitted for review', profile });
});

// Get own seller profile
router.get('/profile', restrictTo('seller', 'admin'), async (req, res, next) => {
  const SellerProfile = mongoose.model('SellerProfile');
  const profile = await SellerProfile.findOne({ user: req.user._id });
  if (!profile) return next(new AppError('Seller profile not found', 404));
  res.json({ success: true, profile });
});

// Update seller profile
router.put('/profile', restrictTo('seller'), async (req, res, next) => {
  const SellerProfile = mongoose.model('SellerProfile');
  const profile = await SellerProfile.findOneAndUpdate({ user: req.user._id }, req.body, { new: true });
  if (!profile) return next(new AppError('Seller profile not found', 404));
  res.json({ success: true, profile });
});

// Seller dashboard analytics
router.get('/analytics', restrictTo('seller', 'admin'), async (req, res) => {
  const sellerId = req.user._id;
  const now = new Date();
  const thirtyDaysAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);

  const [totalProducts, pendingOrders, revenueData, topProducts] = await Promise.all([
    Product.countDocuments({ seller: sellerId }),
    Order.countDocuments({ 'items.seller': sellerId, status: { $in: ['placed', 'confirmed', 'processing'] } }),
    Order.aggregate([
      { $match: { 'items.seller': mongoose.Types.ObjectId(sellerId.toString()), 'payment.status': 'paid', createdAt: { $gte: thirtyDaysAgo } } },
      { $unwind: '$items' },
      { $match: { 'items.seller': mongoose.Types.ObjectId(sellerId.toString()) } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }, orders: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Product.find({ seller: sellerId, status: 'active' })
      .sort({ soldCount: -1 }).limit(5).select('name price soldCount ratings images'),
  ]);

  res.json({ success: true, analytics: { totalProducts, pendingOrders, revenueData, topProducts } });
});

// Seller orders
router.get('/orders', restrictTo('seller'), async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = 20;
  const filter = { 'items.seller': req.user._id };
  if (req.query.status) filter.status = req.query.status;

  const orders = await Order.find(filter)
    .populate('user', 'name email')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  res.json({ success: true, orders });
});

module.exports = router;
