/**
 * @file models/Review.js
 */
const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  rating: { type: Number, required: true, min: 1, max: 5 },
  title: { type: String, maxlength: 100 },
  comment: { type: String, required: true, maxlength: 2000 },
  images: [{ public_id: String, url: String }],
  isVerifiedPurchase: { type: Boolean, default: false },
  helpfulVotes: { type: Number, default: 0 },
  votedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  isApproved: { type: Boolean, default: true },
  sellerResponse: { text: String, respondedAt: Date },
}, { timestamps: true });

reviewSchema.index({ product: 1, user: 1 }, { unique: true }); // One review per product per user
reviewSchema.index({ product: 1, isApproved: 1 });

// Update product ratings on save
reviewSchema.post('save', async function () {
  const Product = mongoose.model('Product');
  const stats = await mongoose.model('Review').aggregate([
    { $match: { product: this.product, isApproved: true } },
    { $group: {
      _id: '$product',
      avg: { $avg: '$rating' },
      count: { $sum: 1 },
      r1: { $sum: { $cond: [{ $eq: ['$rating', 1] }, 1, 0] } },
      r2: { $sum: { $cond: [{ $eq: ['$rating', 2] }, 1, 0] } },
      r3: { $sum: { $cond: [{ $eq: ['$rating', 3] }, 1, 0] } },
      r4: { $sum: { $cond: [{ $eq: ['$rating', 4] }, 1, 0] } },
      r5: { $sum: { $cond: [{ $eq: ['$rating', 5] }, 1, 0] } },
    }},
  ]);
  if (stats.length > 0) {
    await Product.findByIdAndUpdate(this.product, {
      'ratings.average': Math.round(stats[0].avg * 10) / 10,
      'ratings.count': stats[0].count,
      'ratings.distribution': { 1: stats[0].r1, 2: stats[0].r2, 3: stats[0].r3, 4: stats[0].r4, 5: stats[0].r5 },
    });
  }
});

mongoose.model('Review', reviewSchema);


/**
 * @file models/Category.js
 */
const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, unique: true, lowercase: true },
  description: String,
  image: { public_id: String, url: String },
  parent: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null },
  level: { type: Number, default: 0 }, // 0=root, 1=sub, 2=sub-sub
  isActive: { type: Boolean, default: true },
  sortOrder: { type: Number, default: 0 },
  metaTitle: String,
  metaDescription: String,
}, { timestamps: true, toJSON: { virtuals: true } });

categorySchema.virtual('children', {
  ref: 'Category',
  localField: '_id',
  foreignField: 'parent',
});

categorySchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }
  next();
});

mongoose.model('Category', categorySchema);


/**
 * @file models/Cart.js
 */
const cartItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity: { type: Number, required: true, min: 1, default: 1 },
  price: Number, // Snapshot of price at add time
  variant: { name: String, value: String },
}, { _id: true });

const cartSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  items: [cartItemSchema],
  coupon: { code: String, discount: Number, type: String },
  lastUpdated: { type: Date, default: Date.now },
}, { timestamps: true, toJSON: { virtuals: true } });

cartSchema.virtual('totalItems').get(function () {
  return this.items.reduce((sum, item) => sum + item.quantity, 0);
});

cartSchema.virtual('subtotal').get(function () {
  return this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
});

mongoose.model('Cart', cartSchema);


/**
 * @file models/Coupon.js
 */
const couponSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true },
  description: String,
  type: { type: String, enum: ['percentage', 'fixed', 'free_shipping'], required: true },
  value: { type: Number, required: true },
  minOrderAmount: { type: Number, default: 0 },
  maxDiscount: Number, // Cap for percentage coupons
  usageLimit: { type: Number, default: null }, // null = unlimited
  usageCount: { type: Number, default: 0 },
  userUsageLimit: { type: Number, default: 1 }, // Per user
  usedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  categories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }], // Empty = all categories
  validFrom: { type: Date, required: true },
  validUntil: { type: Date, required: true },
  isActive: { type: Boolean, default: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

couponSchema.index({ code: 1 });
couponSchema.index({ validUntil: 1 });

couponSchema.virtual('isValid').get(function () {
  const now = new Date();
  return this.isActive && now >= this.validFrom && now <= this.validUntil &&
    (this.usageLimit === null || this.usageCount < this.usageLimit);
});

mongoose.model('Coupon', couponSchema);


/**
 * @file models/Notification.js
 */
const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: {
    type: String,
    enum: ['order', 'payment', 'delivery', 'review', 'promotion', 'system', 'seller'],
    required: true,
  },
  title: { type: String, required: true },
  message: { type: String, required: true },
  data: mongoose.Schema.Types.Mixed, // Extra data like orderId, productId
  isRead: { type: Boolean, default: false },
  readAt: Date,
}, { timestamps: true });

notificationSchema.index({ user: 1, isRead: 1, createdAt: -1 });

mongoose.model('Notification', notificationSchema);


/**
 * @file models/SellerProfile.js
 */
const sellerProfileSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  storeName: { type: String, required: true },
  storeDescription: String,
  storeLogo: { public_id: String, url: String },
  storeBanner: { public_id: String, url: String },
  status: { type: String, enum: ['pending', 'approved', 'rejected', 'suspended'], default: 'pending' },
  rejectionReason: String,

  // Business details
  businessType: { type: String, enum: ['individual', 'company'] },
  gstNumber: String,
  panNumber: String,

  // Bank details (encrypted in production)
  bankDetails: {
    accountName: String,
    accountNumber: String,
    ifscCode: String,
    bankName: String,
  },

  // Address
  businessAddress: {
    line1: String, line2: String, city: String, state: String, pincode: String,
  },

  // Analytics
  totalSales: { type: Number, default: 0 },
  totalRevenue: { type: Number, default: 0 },
  totalProducts: { type: Number, default: 0 },
  rating: { type: Number, default: 0 },
  totalRatings: { type: Number, default: 0 },

  approvedAt: Date,
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

mongoose.model('SellerProfile', sellerProfileSchema);

module.exports = {
  Review: mongoose.model('Review'),
  Category: mongoose.model('Category'),
  Cart: mongoose.model('Cart'),
  Coupon: mongoose.model('Coupon'),
  Notification: mongoose.model('Notification'),
  SellerProfile: mongoose.model('SellerProfile'),
};
