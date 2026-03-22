/**
 * @file routes/product.routes.js
 */
const router = require('express').Router();
const { protect, restrictTo, optionalAuth } = require('../middleware/auth');
const {
  getProducts, getProduct, createProduct, updateProduct, deleteProduct,
  getRelatedProducts, getRecommendations, getFlashSaleProducts,
  getSellerProducts, searchSuggestions
} = require('../controllers/product.controller');

router.get('/', getProducts);
router.get('/flash-sale', getFlashSaleProducts);
router.get('/recommendations', optionalAuth, getRecommendations);
router.get('/search/suggestions', searchSuggestions);
router.get('/seller/:sellerId', getSellerProducts);
router.get('/:id', optionalAuth, getProduct);
router.get('/:id/related', getRelatedProducts);

router.post('/', protect, restrictTo('seller', 'admin'), createProduct);
router.put('/:id', protect, restrictTo('seller', 'admin'), updateProduct);
router.delete('/:id', protect, restrictTo('seller', 'admin'), deleteProduct);

module.exports = router;
