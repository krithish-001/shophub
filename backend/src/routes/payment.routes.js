/**
 * @file routes/payment.routes.js
 */
const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/auth');
const {
  createRazorpayOrder, verifyRazorpayPayment,
  createStripeIntent, stripeWebhook, initiateRefund
} = require('../controllers/payment.controller');

// Stripe webhook needs raw body
router.post('/webhook/stripe', express.raw({ type: 'application/json' }), stripeWebhook);

router.use(protect);
router.post('/razorpay/create/:orderId', createRazorpayOrder);
router.post('/razorpay/verify', verifyRazorpayPayment);
router.post('/stripe/create/:orderId', createStripeIntent);
router.post('/refund/:orderId', restrictTo('admin'), initiateRefund);

module.exports = router;
