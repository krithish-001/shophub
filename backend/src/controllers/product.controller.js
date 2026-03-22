/**
 * @file controllers/product.controller.js
 * @description Product CRUD, search, filters, recommendations.
 */

const Product = require('../models/Product');
const { Category } = require('../models/index');
const AppError = require('../utils/AppError');
const APIFeatures = require('../utils/APIFeatures');

// ─── Get All Products (with filters, search, pagination) ──────────────────────
exports.getProducts = async (req, res) => {
  const features = new APIFeatures(
    Product.find({ status: 'active' }).populate('category', 'name slug').populate('seller', 'name'),
    req.query
  )
    .search(['name', 'brand', 'tags'])
    .filter()
    .sort()
    .paginate();

  const [products, total] = await Promise.all([
    features.query,
    Product.countDocuments({ status: 'active', ...features.filterQuery }),
  ]);

  res.status(200).json({
    success: true,
    count: products.length,
    total,
    totalPages: Math.ceil(total / (req.query.limit || 20)),
    currentPage: parseInt(req.query.page) || 1,
    products,
  });
};

// ─── Get Single Product ───────────────────────────────────────────────────────
exports.getProduct = async (req, res, next) => {
  const query = req.params.id.match(/^[0-9a-fA-F]{24}$/)
    ? { _id: req.params.id }
    : { slug: req.params.id };

  const product = await Product.findOne({ ...query, status: 'active' })
    .populate('category', 'name slug parent')
    .populate('seller', 'name avatar')
    .lean();

  if (!product) return next(new AppError('Product not found', 404));

  // Increment view count (fire and forget)
  Product.findByIdAndUpdate(product._id, { $inc: { views: 1 } }).exec();

  // Track in recently viewed (if authenticated)
  if (req.user) {
    const User = require('../models/User');
    User.findByIdAndUpdate(req.user._id, {
      $pull: { recentlyViewed: { product: product._id } },
    }).then(() => {
      User.findByIdAndUpdate(req.user._id, {
        $push: {
          recentlyViewed: {
            $each: [{ product: product._id }],
            $position: 0,
            $slice: 20,
          },
        },
      }).exec();
    });
  }

  res.status(200).json({ success: true, product });
};

// ─── Create Product (Seller) ──────────────────────────────────────────────────
exports.createProduct = async (req, res, next) => {
  req.body.seller = req.user._id;

  // Admins can directly approve, sellers need approval
  req.body.status = req.user.role === 'admin' ? 'active' : 'pending_approval';

  const product = await Product.create(req.body);
  await product.populate('category', 'name');

  res.status(201).json({ success: true, message: 'Product created successfully', product });
};

// ─── Update Product ───────────────────────────────────────────────────────────
exports.updateProduct = async (req, res, next) => {
  let product = await Product.findById(req.params.id);
  if (!product) return next(new AppError('Product not found', 404));

  // Only seller who owns it or admin can update
  if (req.user.role !== 'admin' && product.seller.toString() !== req.user._id.toString()) {
    return next(new AppError('Not authorized to update this product', 403));
  }

  // Re-submit for approval if seller edits key fields
  if (req.user.role === 'seller' && (req.body.price || req.body.name || req.body.images)) {
    req.body.status = 'pending_approval';
  }

  product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate('category', 'name');

  res.status(200).json({ success: true, message: 'Product updated successfully', product });
};

// ─── Delete Product ───────────────────────────────────────────────────────────
exports.deleteProduct = async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) return next(new AppError('Product not found', 404));

  if (req.user.role !== 'admin' && product.seller.toString() !== req.user._id.toString()) {
    return next(new AppError('Not authorized to delete this product', 403));
  }

  await product.deleteOne();
  res.status(200).json({ success: true, message: 'Product deleted successfully' });
};

// ─── Get Related Products ─────────────────────────────────────────────────────
exports.getRelatedProducts = async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) return next(new AppError('Product not found', 404));

  const related = await Product.find({
    _id: { $ne: product._id },
    status: 'active',
    $or: [
      { category: product.category },
      { brand: product.brand },
      { tags: { $in: product.tags } },
    ],
  })
    .limit(8)
    .select('name price comparePrice images ratings slug')
    .lean();

  res.status(200).json({ success: true, products: related });
};

// ─── AI-Based Product Recommendations ────────────────────────────────────────
exports.getRecommendations = async (req, res) => {
  const User = require('../models/User');
  const Order = require('../models/Order');

  let recommendedProducts = [];

  if (req.user) {
    // 1. Get user's order history for collaborative filtering
    const orders = await Order.find({ user: req.user._id, status: 'delivered' })
      .select('items')
      .lean();

    const purchasedProductIds = orders.flatMap(o => o.items.map(i => i.product.toString()));
    const purchasedProducts = await Product.find({ _id: { $in: purchasedProductIds } })
      .select('category brand tags')
      .lean();

    // Extract preferences
    const categoryIds = [...new Set(purchasedProducts.map(p => p.category?.toString()))].filter(Boolean);
    const brands = [...new Set(purchasedProducts.map(p => p.brand))].filter(Boolean);
    const tags = [...new Set(purchasedProducts.flatMap(p => p.tags || []))];

    // 2. Get recently viewed
    const user = await User.findById(req.user._id).select('recentlyViewed').lean();
    const recentIds = (user.recentlyViewed || []).slice(0, 5).map(r => r.product);

    if (categoryIds.length > 0 || brands.length > 0) {
      recommendedProducts = await Product.find({
        _id: { $nin: [...purchasedProductIds, ...recentIds] },
        status: 'active',
        $or: [
          { category: { $in: categoryIds } },
          { brand: { $in: brands } },
          { tags: { $in: tags.slice(0, 5) } },
        ],
      })
        .sort({ 'ratings.average': -1, soldCount: -1 })
        .limit(12)
        .select('name price comparePrice images ratings slug brand')
        .lean();
    }
  }

  // Fallback: trending products
  if (recommendedProducts.length < 6) {
    const trending = await Product.find({ status: 'active' })
      .sort({ soldCount: -1, 'ratings.average': -1 })
      .limit(12)
      .select('name price comparePrice images ratings slug brand')
      .lean();

    recommendedProducts = [...recommendedProducts, ...trending].slice(0, 12);
  }

  res.status(200).json({ success: true, products: recommendedProducts });
};

// ─── Flash Sale Products ──────────────────────────────────────────────────────
exports.getFlashSaleProducts = async (req, res) => {
  const products = await Product.find({
    status: 'active',
    isFlashSale: true,
    flashSaleEnd: { $gt: new Date() },
  })
    .sort({ flashSaleEnd: 1 })
    .limit(20)
    .select('name price flashSalePrice flashSaleEnd comparePrice images ratings slug')
    .lean();

  res.status(200).json({ success: true, products });
};

// ─── Get Seller's Products ────────────────────────────────────────────────────
exports.getSellerProducts = async (req, res) => {
  const sellerId = req.params.sellerId || req.user._id;

  const features = new APIFeatures(
    Product.find({ seller: sellerId }).populate('category', 'name'),
    req.query
  ).filter().sort().paginate();

  const products = await features.query;
  const total = await Product.countDocuments({ seller: sellerId });

  res.status(200).json({ success: true, count: products.length, total, products });
};

// ─── Search Suggestions (Autocomplete) ───────────────────────────────────────
exports.searchSuggestions = async (req, res) => {
  const { q } = req.query;
  if (!q || q.length < 2) return res.json({ success: true, suggestions: [] });

  const products = await Product.find({
    status: 'active',
    $text: { $search: q },
  })
    .limit(8)
    .select('name slug images price')
    .lean();

  const categories = await Category.find({
    name: { $regex: q, $options: 'i' },
    isActive: true,
  })
    .limit(3)
    .select('name slug')
    .lean();

  res.json({
    success: true,
    suggestions: {
      products: products.map(p => ({ id: p._id, name: p.name, slug: p.slug, image: p.images[0]?.url, price: p.price })),
      categories: categories.map(c => ({ id: c._id, name: c.name, slug: c.slug })),
    },
  });
};
