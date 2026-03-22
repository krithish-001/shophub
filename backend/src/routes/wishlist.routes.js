/**
 * @file routes/wishlist.routes.js
 */
const router = require('express').Router();
const { protect } = require('../middleware/auth');
const User = require('../models/User');

router.use(protect);

router.get('/', async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate('wishlist', 'name price comparePrice images ratings slug brand stock status');
  res.json({ success: true, wishlist: user.wishlist });
});

router.post('/:productId', async (req, res) => {
  const user = await User.findById(req.user._id);
  const exists = user.wishlist.includes(req.params.productId);
  if (exists) {
    user.wishlist.pull(req.params.productId);
    await user.save();
    return res.json({ success: true, message: 'Removed from wishlist', inWishlist: false });
  }
  user.wishlist.push(req.params.productId);
  await user.save();
  res.json({ success: true, message: 'Added to wishlist', inWishlist: true });
});

module.exports = router;
