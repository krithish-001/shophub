/**
 * @file models/Product.js
 * @description Product model with images, variants, inventory, and SEO fields.
 */

const mongoose = require('mongoose');

const imageSchema = new mongoose.Schema({
  public_id: { type: String, required: true },
  url: { type: String, required: true },
  alt: String,
}, { _id: false });

const variantSchema = new mongoose.Schema({
  name: String, // e.g., "Color", "Size"
  value: String, // e.g., "Red", "XL"
  price: Number,
  stock: { type: Number, default: 0 },
  sku: String,
});

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    maxlength: [200, 'Product name cannot exceed 200 characters'],
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true,
  },
  description: {
    type: String,
    required: [true, 'Product description is required'],
    maxlength: [5000, 'Description cannot exceed 5000 characters'],
  },
  shortDescription: {
    type: String,
    maxlength: [500, 'Short description cannot exceed 500 characters'],
  },

  // Pricing
  price: {
    type: Number,
    required: [true, 'Product price is required'],
    min: [0, 'Price cannot be negative'],
  },
  comparePrice: { type: Number }, // Original MRP for discount display
  costPrice: { type: Number }, // Cost to seller
  discountPercent: { type: Number, default: 0 },

  // Media
  images: {
    type: [imageSchema],
    validate: [arr => arr.length >= 1, 'At least one image is required'],
  },

  // Taxonomy
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Category is required'],
  },
  brand: { type: String, trim: true },
  tags: [String],

  // Inventory
  stock: {
    type: Number,
    required: true,
    default: 0,
    min: [0, 'Stock cannot be negative'],
  },
  sku: { type: String, unique: true, sparse: true },
  lowStockThreshold: { type: Number, default: 10 },

  // Variants (size, color, etc.)
  variants: [variantSchema],
  hasVariants: { type: Boolean, default: false },

  // Seller
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },

  // Ratings
  ratings: {
    average: { type: Number, default: 0, min: 0, max: 5 },
    count: { type: Number, default: 0 },
    distribution: {
      1: { type: Number, default: 0 },
      2: { type: Number, default: 0 },
      3: { type: Number, default: 0 },
      4: { type: Number, default: 0 },
      5: { type: Number, default: 0 },
    },
  },

  // Status
  status: {
    type: String,
    enum: ['draft', 'active', 'inactive', 'pending_approval', 'rejected'],
    default: 'pending_approval',
  },
  rejectionReason: String,
  isFeatured: { type: Boolean, default: false },
  isFlashSale: { type: Boolean, default: false },
  flashSalePrice: Number,
  flashSaleEnd: Date,

  // Shipping
  weight: Number, // in grams
  dimensions: {
    length: Number, // cm
    width: Number,
    height: Number,
  },
  freeShipping: { type: Boolean, default: false },
  shippingCost: { type: Number, default: 0 },

  // SEO
  metaTitle: String,
  metaDescription: String,
  metaKeywords: [String],

  // Analytics
  views: { type: Number, default: 0 },
  soldCount: { type: Number, default: 0 },

  // Attributes (flexible key-value pairs)
  attributes: [{
    key: String,
    value: String,
  }],
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// ─── Indexes ──────────────────────────────────────────────────────────────────
productSchema.index({ name: 'text', description: 'text', brand: 'text', tags: 'text' });
productSchema.index({ category: 1, status: 1 });
productSchema.index({ seller: 1 });
productSchema.index({ price: 1 });
productSchema.index({ 'ratings.average': -1 });
productSchema.index({ soldCount: -1 });
productSchema.index({ createdAt: -1 });
productSchema.index({ slug: 1 });
productSchema.index({ isFlashSale: 1, flashSaleEnd: 1 });

// ─── Virtual: discountAmount ──────────────────────────────────────────────────
productSchema.virtual('discountAmount').get(function () {
  if (this.comparePrice && this.comparePrice > this.price) {
    return this.comparePrice - this.price;
  }
  return 0;
});

productSchema.virtual('isInStock').get(function () {
  return this.stock > 0;
});

productSchema.virtual('isLowStock').get(function () {
  return this.stock > 0 && this.stock <= this.lowStockThreshold;
});

// ─── Pre-save: Generate slug ──────────────────────────────────────────────────
productSchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9 -]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim('-') + '-' + this._id.toString().slice(-6);
  }

  // Calculate discount percent from comparePrice
  if (this.comparePrice && this.comparePrice > this.price) {
    this.discountPercent = Math.round(((this.comparePrice - this.price) / this.comparePrice) * 100);
  }

  next();
});

module.exports = mongoose.model('Product', productSchema);
