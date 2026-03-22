/**
 * @file routes/review.routes.js
 */
const router = require('express').Router();
const { protect, restrictTo } = require('../middleware/auth');
const mongoose = require('mongoose');
const AppError = require('../utils/AppError');

// GET /api/v1/reviews/product/:productId
router.get('/product/:productId', async (req, res) => {
  const Review = mongoose.model('Review');
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const sort = req.query.sort === 'helpful' ? { helpfulVotes: -1 } : { createdAt: -1 };

  const [reviews, total] = await Promise.all([
    Review.find({ product: req.params.productId, isApproved: true })
      .populate('user', 'name avatar')
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Review.countDocuments({ product: req.params.productId, isApproved: true }),
  ]);

  res.json({ success: true, count: reviews.length, total, reviews });
});

// POST /api/v1/reviews — create review
router.post('/', protect, async (req, res, next) => {
  const Review = mongoose.model('Review');
  const Order = mongoose.model('Order');
  const { productId, orderId, rating, title, comment } = req.body;

  const existing = await Review.findOne({ product: productId, user: req.user._id });
  if (existing) return next(new AppError('You have already reviewed this product', 400));

  // Check if verified purchase
  let isVerifiedPurchase = false;
  if (orderId) {
    const order = await Order.findOne({
      _id: orderId, user: req.user._id, status: 'delivered',
      'items.product': productId,
    });
    isVerifiedPurchase = !!order;
  }

  const review = await Review.create({
    product: productId, user: req.user._id, order: orderId,
    rating, title, comment, isVerifiedPurchase,
    images: req.body.images || [],
  });

  await review.populate('user', 'name avatar');
  res.status(201).json({ success: true, review });
});

// PUT /api/v1/reviews/:id/helpful — mark as helpful
router.put('/:id/helpful', protect, async (req, res, next) => {
  const Review = mongoose.model('Review');
  const review = await Review.findById(req.params.id);
  if (!review) return next(new AppError('Review not found', 404));

  const alreadyVoted = review.votedBy.includes(req.user._id);
  if (alreadyVoted) {
    review.votedBy.pull(req.user._id);
    review.helpfulVotes = Math.max(0, review.helpfulVotes - 1);
  } else {
    review.votedBy.push(req.user._id);
    review.helpfulVotes += 1;
  }
  await review.save();
  res.json({ success: true, helpfulVotes: review.helpfulVotes, voted: !alreadyVoted });
});

// DELETE /api/v1/reviews/:id
router.delete('/:id', protect, async (req, res, next) => {
  const Review = mongoose.model('Review');
  const review = await Review.findById(req.params.id);
  if (!review) return next(new AppError('Review not found', 404));
  if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new AppError('Not authorized', 403));
  }
  await review.deleteOne();
  res.json({ success: true, message: 'Review deleted' });
});

module.exports = router;
