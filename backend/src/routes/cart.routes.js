/**
 * @file routes/cart.routes.js
 */
const router = require('express').Router();
const { protect } = require('../middleware/auth');
const Cart = require('../models/index').Cart || require('mongoose').model('Cart');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');

router.use(protect);

// GET /api/v1/cart
router.get('/', async (req, res) => {
  const mongoose = require('mongoose');
  const CartModel = mongoose.model('Cart');
  let cart = await CartModel.findOne({ user: req.user._id })
    .populate('items.product', 'name price comparePrice images stock status brand slug');
  if (!cart) cart = await CartModel.create({ user: req.user._id, items: [] });
  res.json({ success: true, cart });
});

// POST /api/v1/cart — add item
router.post('/', async (req, res, next) => {
  const mongoose = require('mongoose');
  const CartModel = mongoose.model('Cart');
  const { productId, quantity = 1, variant } = req.body;

  const product = await Product.findById(productId);
  if (!product || product.status !== 'active') return next(new AppError('Product not available', 400));
  if (product.stock < quantity) return next(new AppError(`Only ${product.stock} items in stock`, 400));

  let cart = await CartModel.findOne({ user: req.user._id });
  if (!cart) cart = new (mongoose.model('Cart'))({ user: req.user._id, items: [] });

  const existingItem = cart.items.find(i =>
    i.product.toString() === productId &&
    JSON.stringify(i.variant) === JSON.stringify(variant)
  );

  if (existingItem) {
    const newQty = existingItem.quantity + quantity;
    if (newQty > product.stock) return next(new AppError(`Only ${product.stock} items in stock`, 400));
    existingItem.quantity = newQty;
    existingItem.price = product.price;
  } else {
    cart.items.push({ product: productId, quantity, price: product.price, variant });
  }

  cart.lastUpdated = new Date();
  await cart.save();
  await cart.populate('items.product', 'name price comparePrice images stock status brand slug');

  res.json({ success: true, message: 'Item added to cart', cart });
});

// PUT /api/v1/cart/:itemId — update quantity
router.put('/:itemId', async (req, res, next) => {
  const mongoose = require('mongoose');
  const CartModel = mongoose.model('Cart');
  const { quantity } = req.body;
  if (!quantity || quantity < 1) return next(new AppError('Quantity must be at least 1', 400));

  const cart = await CartModel.findOne({ user: req.user._id });
  if (!cart) return next(new AppError('Cart not found', 404));

  const item = cart.items.id(req.params.itemId);
  if (!item) return next(new AppError('Item not found in cart', 404));

  const product = await Product.findById(item.product);
  if (quantity > product.stock) return next(new AppError(`Only ${product.stock} items in stock`, 400));

  item.quantity = quantity;
  await cart.save();
  await cart.populate('items.product', 'name price comparePrice images stock status brand slug');

  res.json({ success: true, message: 'Cart updated', cart });
});

// DELETE /api/v1/cart/:itemId — remove item
router.delete('/:itemId', async (req, res, next) => {
  const mongoose = require('mongoose');
  const CartModel = mongoose.model('Cart');
  const cart = await CartModel.findOne({ user: req.user._id });
  if (!cart) return next(new AppError('Cart not found', 404));

  cart.items = cart.items.filter(i => i._id.toString() !== req.params.itemId);
  await cart.save();
  res.json({ success: true, message: 'Item removed from cart', cart });
});

// DELETE /api/v1/cart — clear cart
router.delete('/', async (req, res) => {
  const mongoose = require('mongoose');
  await mongoose.model('Cart').findOneAndUpdate({ user: req.user._id }, { $set: { items: [], coupon: null } });
  res.json({ success: true, message: 'Cart cleared' });
});

// POST /api/v1/cart/coupon — apply coupon
router.post('/coupon/apply', async (req, res, next) => {
  const mongoose = require('mongoose');
  const CartModel = mongoose.model('Cart');
  const CouponModel = mongoose.model('Coupon');
  const { code } = req.body;

  const cart = await CartModel.findOne({ user: req.user._id }).populate('items.product', 'price');
  if (!cart || !cart.items.length) return next(new AppError('Cart is empty', 400));

  const coupon = await CouponModel.findOne({ code: code.toUpperCase() });
  if (!coupon || !coupon.isValid) return next(new AppError('Invalid or expired coupon', 400));

  const subtotal = cart.items.reduce((s, i) => s + (i.price * i.quantity), 0);
  if (subtotal < coupon.minOrderAmount) return next(new AppError(`Minimum order ₹${coupon.minOrderAmount} required`, 400));

  let discount = 0;
  if (coupon.type === 'percentage') {
    discount = (subtotal * coupon.value) / 100;
    if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
  } else {
    discount = Math.min(coupon.value, subtotal);
  }

  cart.coupon = { code: coupon.code, discount, type: coupon.type };
  await cart.save();
  res.json({ success: true, message: 'Coupon applied!', discount, coupon: cart.coupon });
});

module.exports = router;
