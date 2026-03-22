/**
 * @file routes/coupon.routes.js
 */
const router = require('express').Router();
const { protect, restrictTo } = require('../middleware/auth');
const mongoose = require('mongoose');
const AppError = require('../utils/AppError');

// Validate coupon (public)
router.post('/validate', protect, async (req, res, next) => {
  const Coupon = mongoose.model('Coupon');
  const { code, cartTotal } = req.body;
  const coupon = await Coupon.findOne({ code: code?.toUpperCase() });
  if (!coupon || !coupon.isValid) return next(new AppError('Invalid or expired coupon', 400));
  if (cartTotal < coupon.minOrderAmount) return next(new AppError(`Min order ₹${coupon.minOrderAmount} required`, 400));
  const userUses = coupon.usedBy.filter(id => id.toString() === req.user._id.toString()).length;
  if (userUses >= coupon.userUsageLimit) return next(new AppError('Coupon limit reached', 400));

  let discount = 0;
  if (coupon.type === 'percentage') {
    discount = (cartTotal * coupon.value) / 100;
    if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
  } else {
    discount = Math.min(coupon.value, cartTotal);
  }

  res.json({ success: true, coupon: { code: coupon.code, type: coupon.type, value: coupon.value, discount } });
});

// Admin CRUD
router.use(protect, restrictTo('admin'));

router.get('/', async (req, res) => {
  const Coupon = mongoose.model('Coupon');
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  res.json({ success: true, coupons });
});

router.post('/', async (req, res) => {
  const Coupon = mongoose.model('Coupon');
  const coupon = await Coupon.create({ ...req.body, createdBy: req.user._id });
  res.status(201).json({ success: true, coupon });
});

router.put('/:id', async (req, res, next) => {
  const Coupon = mongoose.model('Coupon');
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!coupon) return next(new AppError('Coupon not found', 404));
  res.json({ success: true, coupon });
});

router.delete('/:id', async (req, res) => {
  const Coupon = mongoose.model('Coupon');
  await Coupon.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Coupon deleted' });
});

module.exports = router;
