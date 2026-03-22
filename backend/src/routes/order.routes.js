/**
 * @file routes/order.routes.js
 */
const router = require('express').Router();
const { protect, restrictTo } = require('../middleware/auth');
const {
  createOrder, getMyOrders, getOrder, cancelOrder,
  updateOrderStatus, getAllOrders
} = require('../controllers/order.controller');

router.use(protect);
router.post('/', createOrder);
router.get('/my', getMyOrders);
router.get('/:id', getOrder);
router.put('/:id/cancel', cancelOrder);
router.put('/:id/status', restrictTo('admin', 'seller'), updateOrderStatus);
router.get('/', restrictTo('admin'), getAllOrders);

module.exports = router;
