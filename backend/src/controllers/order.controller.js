/**
 * @file controllers/order.controller.js
 * @description Order creation, management, tracking, and history.
 */

const Order = require('../models/Order');
const { Cart, Coupon } = require('../models/index');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');
const { emitOrderUpdate, emitToUser, emitToAdmins } = require('../config/socket');
const { createNotification } = require('../services/notification.service');
const emailService = require('../services/email.service');

// ─── Create Order (Checkout) ──────────────────────────────────────────────────
exports.createOrder = async (req, res, next) => {
  const { shippingAddressId, paymentMethod, couponCode, customerNotes } = req.body;

  // 1. Get user's cart
  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  if (!cart || cart.items.length === 0) return next(new AppError('Cart is empty', 400));

  // 2. Validate all items and calculate pricing
  let subtotal = 0;
  const orderItems = [];
  const stockUpdates = [];

  for (const item of cart.items) {
    const product = item.product;
    if (!product || product.status !== 'active') {
      return next(new AppError(`Product "${item.product?.name || 'Unknown'}" is no longer available`, 400));
    }
    if (product.stock < item.quantity) {
      return next(new AppError(`Insufficient stock for "${product.name}". Available: ${product.stock}`, 400));
    }

    const price = product.isFlashSale && product.flashSaleEnd > new Date()
      ? product.flashSalePrice
      : product.price;

    subtotal += price * item.quantity;
    orderItems.push({
      product: product._id,
      seller: product.seller,
      name: product.name,
      image: product.images[0]?.url,
      price,
      quantity: item.quantity,
      variant: item.variant,
    });

    stockUpdates.push({
      filter: { _id: product._id, stock: { $gte: item.quantity } },
      update: { $inc: { stock: -item.quantity, soldCount: item.quantity } },
    });
  }

  // 3. Get shipping address
  const user = req.user;
  const address = user.addresses.id(shippingAddressId) || user.addresses.find(a => a.isDefault);
  if (!address) return next(new AppError('Please add a shipping address', 400));

  // 4. Apply coupon
  let couponDiscount = 0;
  let couponData = null;
  if (couponCode) {
    const coupon = await Coupon.findOne({ code: couponCode.toUpperCase() });
    if (!coupon || !coupon.isValid) return next(new AppError('Invalid or expired coupon', 400));
    if (subtotal < coupon.minOrderAmount) {
      return next(new AppError(`Minimum order amount for this coupon is ₹${coupon.minOrderAmount}`, 400));
    }
    const userUsageCount = coupon.usedBy.filter(id => id.toString() === user._id.toString()).length;
    if (userUsageCount >= coupon.userUsageLimit) {
      return next(new AppError('Coupon usage limit reached for your account', 400));
    }

    if (coupon.type === 'percentage') {
      couponDiscount = (subtotal * coupon.value) / 100;
      if (coupon.maxDiscount) couponDiscount = Math.min(couponDiscount, coupon.maxDiscount);
    } else if (coupon.type === 'fixed') {
      couponDiscount = Math.min(coupon.value, subtotal);
    }

    couponData = { code: coupon.code, discount: couponDiscount };

    // Mark coupon as used
    coupon.usedBy.push(user._id);
    coupon.usageCount += 1;
    await coupon.save();
  }

  // 5. Calculate totals
  const shippingCost = subtotal >= 499 ? 0 : 49; // Free shipping above ₹499
  const taxAmount = Math.round(subtotal * 0.18); // 18% GST
  const total = subtotal + shippingCost + taxAmount - couponDiscount;

  // 6. Reserve stock atomically
  for (const update of stockUpdates) {
    const result = await Product.findOneAndUpdate(update.filter, update.update);
    if (!result) return next(new AppError('Stock changed during checkout. Please try again.', 409));
  }

  // 7. Create order
  const order = await Order.create({
    user: user._id,
    items: orderItems,
    shippingAddress: {
      fullName: address.fullName,
      phone: address.phone,
      line1: address.line1,
      line2: address.line2,
      city: address.city,
      state: address.state,
      pincode: address.pincode,
      country: address.country,
    },
    pricing: { subtotal, shippingCost, taxAmount, couponDiscount, total },
    coupon: couponData,
    payment: { method: paymentMethod, status: paymentMethod === 'cod' ? 'pending' : 'pending' },
    status: paymentMethod === 'cod' ? 'confirmed' : 'placed',
    customerNotes,
  });

  // 8. Clear cart
  await Cart.findOneAndUpdate({ user: user._id }, { $set: { items: [], coupon: null } });

  // 9. Notify
  await createNotification(user._id, 'order', 'Order Placed! 🛍️', `Order #${order.orderNumber} has been placed successfully.`, { orderId: order._id });
  await emailService.sendOrderConfirmation(user, order);
  emitToUser(user._id.toString(), 'order:created', { orderId: order._id, orderNumber: order.orderNumber });
  emitToAdmins('new:order', { orderId: order._id, total: order.pricing.total });

  res.status(201).json({ success: true, message: 'Order placed successfully', order });
};

// ─── Get My Orders ────────────────────────────────────────────────────────────
exports.getMyOrders = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const filter = { user: req.user._id };
  if (req.query.status) filter.status = req.query.status;

  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Order.countDocuments(filter),
  ]);

  res.status(200).json({ success: true, count: orders.length, total, orders });
};

// ─── Get Single Order ─────────────────────────────────────────────────────────
exports.getOrder = async (req, res, next) => {
  const order = await Order.findById(req.params.id)
    .populate('items.product', 'name images slug')
    .populate('user', 'name email');

  if (!order) return next(new AppError('Order not found', 404));

  // Users can only see their own orders; admins see all
  if (req.user.role !== 'admin' && order.user._id.toString() !== req.user._id.toString()) {
    return next(new AppError('Not authorized', 403));
  }

  res.status(200).json({ success: true, order });
};

// ─── Cancel Order ─────────────────────────────────────────────────────────────
exports.cancelOrder = async (req, res, next) => {
  const order = await Order.findById(req.params.id);
  if (!order) return next(new AppError('Order not found', 404));

  if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new AppError('Not authorized', 403));
  }

  const cancellableStatuses = ['placed', 'confirmed', 'processing'];
  if (!cancellableStatuses.includes(order.status)) {
    return next(new AppError(`Cannot cancel order with status: ${order.status}`, 400));
  }

  // Restore stock
  for (const item of order.items) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: item.quantity, soldCount: -item.quantity },
    });
  }

  order.status = 'cancelled';
  order.cancelledAt = new Date();
  order.cancellationReason = req.body.reason || 'Cancelled by user';
  await order.save();

  await createNotification(order.user, 'order', 'Order Cancelled', `Order #${order.orderNumber} has been cancelled.`, { orderId: order._id });
  emitOrderUpdate(order._id.toString(), { status: 'cancelled', orderNumber: order.orderNumber });

  res.status(200).json({ success: true, message: 'Order cancelled successfully', order });
};

// ─── Update Order Status (Admin/Seller) ───────────────────────────────────────
exports.updateOrderStatus = async (req, res, next) => {
  const { status, trackingNumber, carrier, location } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) return next(new AppError('Order not found', 404));

  const validTransitions = {
    placed: ['confirmed', 'cancelled'],
    confirmed: ['processing', 'cancelled'],
    processing: ['shipped', 'cancelled'],
    shipped: ['out_for_delivery'],
    out_for_delivery: ['delivered'],
    delivered: ['return_requested'],
    return_requested: ['returned', 'cancelled'],
    returned: ['refunded'],
  };

  if (!validTransitions[order.status]?.includes(status)) {
    return next(new AppError(`Cannot transition from ${order.status} to ${status}`, 400));
  }

  order.status = status;
  order[`${status}At`] = new Date();

  if (status === 'shipped') {
    order.tracking.trackingNumber = trackingNumber;
    order.tracking.carrier = carrier;
    order.tracking.estimatedDelivery = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000); // +5 days
  }

  if (status === 'delivered') {
    order.payment.status = order.payment.method === 'cod' ? 'paid' : order.payment.status;
    order.payment.paidAt = order.payment.paidAt || new Date();
  }

  // Add tracking event
  order.tracking.events.push({
    status,
    description: req.body.description || `Order ${status}`,
    location: location || '',
    timestamp: new Date(),
  });

  await order.save();

  // Notifications
  const messages = {
    confirmed: 'Your order has been confirmed',
    shipped: `Your order has been shipped via ${carrier}. Tracking: ${trackingNumber}`,
    out_for_delivery: 'Your order is out for delivery!',
    delivered: 'Your order has been delivered. Enjoy! 🎉',
  };

  if (messages[status]) {
    await createNotification(order.user, 'delivery', `Order ${status.charAt(0).toUpperCase() + status.slice(1)}`, messages[status], { orderId: order._id });
    emitOrderUpdate(order._id.toString(), { status, tracking: order.tracking });
    emitToUser(order.user.toString(), 'order:updated', { orderId: order._id, status });
  }

  res.status(200).json({ success: true, message: 'Order status updated', order });
};

// ─── Admin: Get All Orders ────────────────────────────────────────────────────
exports.getAllOrders = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.paymentStatus) filter['payment.status'] = req.query.paymentStatus;

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Order.countDocuments(filter),
  ]);

  res.status(200).json({ success: true, count: orders.length, total, orders });
};
