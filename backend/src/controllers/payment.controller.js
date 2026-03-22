/**
 * @file controllers/payment.controller.js
 * @description Payment processing: Razorpay and Stripe integration.
 */

const crypto = require('crypto');
const Razorpay = require('razorpay');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Order = require('../models/Order');
const AppError = require('../utils/AppError');
const { createNotification } = require('../services/notification.service');
const emailService = require('../services/email.service');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// ─── Create Razorpay Order ────────────────────────────────────────────────────
exports.createRazorpayOrder = async (req, res, next) => {
  const order = await Order.findById(req.params.orderId);
  if (!order) return next(new AppError('Order not found', 404));
  if (order.user.toString() !== req.user._id.toString()) return next(new AppError('Not authorized', 403));
  if (order.payment.status === 'paid') return next(new AppError('Order already paid', 400));

  const razorpayOrder = await razorpay.orders.create({
    amount: Math.round(order.pricing.total * 100), // Amount in paise
    currency: 'INR',
    receipt: order.orderNumber,
    notes: { orderId: order._id.toString(), userId: req.user._id.toString() },
  });

  // Save razorpay order ID
  order.payment.razorpayOrderId = razorpayOrder.id;
  await order.save();

  res.status(200).json({
    success: true,
    key: process.env.RAZORPAY_KEY_ID,
    amount: razorpayOrder.amount,
    currency: razorpayOrder.currency,
    razorpayOrderId: razorpayOrder.id,
    orderNumber: order.orderNumber,
  });
};

// ─── Verify Razorpay Payment ──────────────────────────────────────────────────
exports.verifyRazorpayPayment = async (req, res, next) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body;

  // Verify signature
  const body = razorpay_order_id + '|' + razorpay_payment_id;
  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(body)
    .digest('hex');

  if (expectedSignature !== razorpay_signature) {
    return next(new AppError('Payment verification failed. Invalid signature.', 400));
  }

  // Update order
  const order = await Order.findById(orderId);
  if (!order) return next(new AppError('Order not found', 404));

  order.payment.status = 'paid';
  order.payment.razorpayPaymentId = razorpay_payment_id;
  order.payment.razorpaySignature = razorpay_signature;
  order.payment.paidAt = new Date();
  order.status = 'confirmed';
  order.confirmedAt = new Date();
  order.tracking.events.push({ status: 'confirmed', description: 'Payment received. Order confirmed.' });
  await order.save();

  await createNotification(order.user, 'payment', 'Payment Successful ✅', `Payment of ₹${order.pricing.total} for Order #${order.orderNumber} received.`, { orderId: order._id });

  const user = req.user;
  await emailService.sendOrderConfirmation(user, order);

  res.status(200).json({ success: true, message: 'Payment verified successfully', order });
};

// ─── Create Stripe Payment Intent ────────────────────────────────────────────
exports.createStripeIntent = async (req, res, next) => {
  const order = await Order.findById(req.params.orderId);
  if (!order) return next(new AppError('Order not found', 404));
  if (order.user.toString() !== req.user._id.toString()) return next(new AppError('Not authorized', 403));
  if (order.payment.status === 'paid') return next(new AppError('Order already paid', 400));

  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(order.pricing.total * 100), // Cents
    currency: 'inr',
    metadata: { orderId: order._id.toString(), orderNumber: order.orderNumber },
    description: `Payment for Order #${order.orderNumber}`,
  });

  order.payment.stripePaymentIntentId = paymentIntent.id;
  await order.save();

  res.status(200).json({
    success: true,
    clientSecret: paymentIntent.client_secret,
    paymentIntentId: paymentIntent.id,
  });
};

// ─── Stripe Webhook ───────────────────────────────────────────────────────────
exports.stripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.rawBody, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'payment_intent.succeeded') {
    const paymentIntent = event.data.object;
    const orderId = paymentIntent.metadata.orderId;

    const order = await Order.findById(orderId);
    if (order && order.payment.status !== 'paid') {
      order.payment.status = 'paid';
      order.payment.paidAt = new Date();
      order.status = 'confirmed';
      order.confirmedAt = new Date();
      await order.save();

      await createNotification(order.user, 'payment', 'Payment Successful ✅',
        `Payment for Order #${order.orderNumber} received.`, { orderId });
    }
  }

  if (event.type === 'payment_intent.payment_failed') {
    const paymentIntent = event.data.object;
    const orderId = paymentIntent.metadata.orderId;

    const order = await Order.findById(orderId);
    if (order) {
      order.payment.status = 'failed';
      await order.save();
      await createNotification(order.user, 'payment', 'Payment Failed ❌',
        `Payment for Order #${order.orderNumber} failed. Please retry.`, { orderId });
    }
  }

  res.status(200).json({ received: true });
};

// ─── Initiate Refund ──────────────────────────────────────────────────────────
exports.initiateRefund = async (req, res, next) => {
  const order = await Order.findById(req.params.orderId);
  if (!order) return next(new AppError('Order not found', 404));
  if (order.payment.status !== 'paid') return next(new AppError('Order not paid', 400));

  let refund;
  if (order.payment.razorpayPaymentId) {
    refund = await razorpay.payments.refund(order.payment.razorpayPaymentId, {
      amount: Math.round(order.pricing.total * 100),
      notes: { orderId: order._id.toString(), reason: req.body.reason },
    });
  } else if (order.payment.stripePaymentIntentId) {
    refund = await stripe.refunds.create({
      payment_intent: order.payment.stripePaymentIntentId,
      reason: 'requested_by_customer',
    });
  }

  order.payment.status = 'refunded';
  order.status = 'refunded';
  await order.save();

  await createNotification(order.user, 'payment', 'Refund Initiated 💰',
    `Refund of ₹${order.pricing.total} for Order #${order.orderNumber} initiated. Takes 3-5 business days.`,
    { orderId: order._id });

  res.status(200).json({ success: true, message: 'Refund initiated successfully', refund });
};
