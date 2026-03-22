/**
 * @file routes/user.routes.js
 */
const router = require('express').Router();
const { protect } = require('../middleware/auth');
const User = require('../models/User');
const AppError = require('../utils/AppError');

router.use(protect);

// Update profile
router.put('/profile', async (req, res) => {
  const { name, phone, notificationPrefs } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name, phone, notificationPrefs },
    { new: true, runValidators: true }
  ).select('-password');
  res.json({ success: true, user });
});

// Change password
router.put('/change-password', async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!user.password) return next(new AppError('Use Google sign-in to change password', 400));
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) return next(new AppError('Current password is incorrect', 400));
  user.password = newPassword;
  await user.save();
  res.json({ success: true, message: 'Password changed successfully' });
});

// Addresses
router.get('/addresses', async (req, res) => {
  const user = await User.findById(req.user._id).select('addresses');
  res.json({ success: true, addresses: user.addresses });
});

router.post('/addresses', async (req, res, next) => {
  const user = await User.findById(req.user._id);
  if (user.addresses.length >= 5) return next(new AppError('Maximum 5 addresses allowed', 400));
  if (req.body.isDefault) {
    user.addresses.forEach(a => a.isDefault = false);
  }
  if (!user.addresses.length) req.body.isDefault = true;
  user.addresses.push(req.body);
  await user.save();
  res.status(201).json({ success: true, addresses: user.addresses });
});

router.put('/addresses/:addressId', async (req, res, next) => {
  const user = await User.findById(req.user._id);
  const addr = user.addresses.id(req.params.addressId);
  if (!addr) return next(new AppError('Address not found', 404));
  if (req.body.isDefault) user.addresses.forEach(a => a.isDefault = false);
  Object.assign(addr, req.body);
  await user.save();
  res.json({ success: true, addresses: user.addresses });
});

router.delete('/addresses/:addressId', async (req, res, next) => {
  const user = await User.findById(req.user._id);
  const addr = user.addresses.id(req.params.addressId);
  if (!addr) return next(new AppError('Address not found', 404));
  addr.deleteOne();
  await user.save();
  res.json({ success: true, message: 'Address removed', addresses: user.addresses });
});

// Recently viewed
router.get('/recently-viewed', async (req, res) => {
  const user = await User.findById(req.user._id)
    .select('recentlyViewed')
    .populate('recentlyViewed.product', 'name price images slug ratings');
  res.json({ success: true, products: user.recentlyViewed.map(r => r.product).filter(Boolean) });
});

module.exports = router;
