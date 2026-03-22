/**
 * @file seed/seedData.js
 * @description Seeds the database with sample data for development/testing.
 * Run: npm run seed
 */

require('dotenv').config({ path: '../../.env' });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Models
const User = require('../models/User');
const Product = require('../models/Product');
require('../models/index'); // register all models

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ecommerce_db');
  console.log('✅ DB Connected');
};

const categories = [
  { name: 'Electronics', slug: 'electronics', description: 'Phones, laptops, tablets and more' },
  { name: 'Fashion', slug: 'fashion', description: 'Clothing, shoes and accessories' },
  { name: 'Home & Kitchen', slug: 'home-kitchen', description: 'Furniture, appliances and decor' },
  { name: 'Books', slug: 'books', description: 'Fiction, non-fiction, textbooks' },
  { name: 'Sports', slug: 'sports', description: 'Equipment, clothing and accessories' },
  { name: 'Beauty', slug: 'beauty', description: 'Skincare, makeup and personal care' },
  { name: 'Toys', slug: 'toys', description: 'Games, toys and hobbies' },
  { name: 'Grocery', slug: 'grocery', description: 'Food, beverages and household essentials' },
];

const users = [
  { name: 'Admin User', email: 'admin@shophub.com', password: 'Admin@1234', role: 'admin', isEmailVerified: true },
  { name: 'John Seller', email: 'seller@shophub.com', password: 'Seller@1234', role: 'seller', isEmailVerified: true },
  { name: 'Jane Customer', email: 'user@shophub.com', password: 'User@1234', role: 'user', isEmailVerified: true },
  { name: 'Bob Smith', email: 'bob@example.com', password: 'User@1234', role: 'user', isEmailVerified: true },
];

const getProducts = (categoryMap, sellerId) => [
  // Electronics
  {
    name: 'Apple iPhone 15 Pro Max 256GB',
    slug: 'apple-iphone-15-pro-max-256gb',
    description: 'The iPhone 15 Pro Max features a titanium design, A17 Pro chip, and the most powerful camera system on iPhone. Features include a 48MP main camera, 5x telephoto zoom, and Action button.',
    shortDescription: 'Apple\'s flagship iPhone with titanium design and A17 Pro chip',
    price: 134900, comparePrice: 149900, discountPercent: 10,
    category: categoryMap['electronics'], brand: 'Apple',
    tags: ['iphone', 'apple', 'smartphone', '5g'],
    stock: 45, sku: 'APPL-IP15-PM-256',
    images: [
      { public_id: 'iphone15', url: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800', alt: 'iPhone 15 Pro Max' },
      { public_id: 'iphone15-2', url: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=800', alt: 'iPhone 15 side' },
    ],
    seller: sellerId, status: 'active', isFeatured: true,
    ratings: { average: 4.7, count: 1243, distribution: { 1: 12, 2: 18, 3: 45, 4: 234, 5: 934 } },
    soldCount: 892, views: 15420,
    attributes: [{ key: 'Storage', value: '256GB' }, { key: 'RAM', value: '8GB' }, { key: 'Display', value: '6.7 inch OLED' }],
  },
  {
    name: 'Samsung Galaxy S24 Ultra',
    slug: 'samsung-galaxy-s24-ultra',
    description: 'Galaxy S24 Ultra with built-in S Pen, 200MP camera system, and Snapdragon 8 Gen 3 processor. The ultimate smartphone for productivity and creativity.',
    shortDescription: 'Samsung flagship with 200MP camera and built-in S Pen',
    price: 124999, comparePrice: 139999,
    category: categoryMap['electronics'], brand: 'Samsung',
    tags: ['samsung', 'android', 'smartphone', 's-pen'],
    stock: 30, sku: 'SAMS-GS24U',
    images: [{ public_id: 's24', url: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=800', alt: 'Samsung S24' }],
    seller: sellerId, status: 'active', isFeatured: true,
    ratings: { average: 4.5, count: 876, distribution: { 1: 10, 2: 20, 3: 56, 4: 290, 5: 500 } },
    soldCount: 654, views: 12300,
  },
  {
    name: 'Sony WH-1000XM5 Wireless Headphones',
    slug: 'sony-wh-1000xm5',
    description: 'Industry-leading noise canceling headphones with exceptional sound quality. Up to 30 hours battery life, multipoint connection, and Speak-to-Chat technology.',
    shortDescription: 'Best-in-class noise canceling wireless headphones',
    price: 24990, comparePrice: 34990,
    category: categoryMap['electronics'], brand: 'Sony',
    tags: ['headphones', 'sony', 'wireless', 'noise-canceling'],
    stock: 120, sku: 'SONY-WH1000XM5',
    images: [{ public_id: 'sony-wh', url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800', alt: 'Sony Headphones' }],
    seller: sellerId, status: 'active', isFlashSale: true, flashSalePrice: 19990, flashSaleEnd: new Date(Date.now() + 24 * 60 * 60 * 1000),
    ratings: { average: 4.8, count: 2341, distribution: { 1: 15, 2: 25, 3: 101, 4: 500, 5: 1700 } },
    soldCount: 2100, views: 28900,
  },
  {
    name: 'MacBook Air M3 13-inch',
    slug: 'macbook-air-m3-13-inch',
    description: 'Supercharged by M3 chip, MacBook Air is the best laptop for everyday tasks. Features 18-hour battery life, stunning Liquid Retina display, and MagSafe charging.',
    shortDescription: 'Apple MacBook Air with M3 chip, 18-hour battery life',
    price: 114900, comparePrice: 119900,
    category: categoryMap['electronics'], brand: 'Apple',
    tags: ['macbook', 'apple', 'laptop', 'm3'],
    stock: 25, sku: 'APPL-MBA-M3-13',
    images: [{ public_id: 'macbook', url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800', alt: 'MacBook Air' }],
    seller: sellerId, status: 'active', isFeatured: true,
    ratings: { average: 4.9, count: 567, distribution: { 1: 3, 2: 7, 3: 20, 4: 137, 5: 400 } },
    soldCount: 340, views: 9800,
  },
  // Fashion
  {
    name: 'Nike Air Max 270 React',
    slug: 'nike-air-max-270-react',
    description: 'The Nike Air Max 270 React combines two of Nike\'s most innovative technologies for a uniquely comfortable ride. Features Max Air unit and React foam for superior cushioning.',
    shortDescription: 'Nike Air Max with React foam for ultimate comfort',
    price: 8995, comparePrice: 12995,
    category: categoryMap['fashion'], brand: 'Nike',
    tags: ['nike', 'shoes', 'sneakers', 'running'],
    stock: 200, sku: 'NIKE-AM270R',
    images: [{ public_id: 'nike', url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800', alt: 'Nike Air Max' }],
    seller: sellerId, status: 'active',
    ratings: { average: 4.3, count: 1567, distribution: { 1: 45, 2: 67, 3: 205, 4: 450, 5: 800 } },
    soldCount: 1230, views: 18900,
    variants: [
      { name: 'Size', value: 'UK 7', stock: 40 },
      { name: 'Size', value: 'UK 8', stock: 60 },
      { name: 'Size', value: 'UK 9', stock: 50 },
      { name: 'Size', value: 'UK 10', stock: 30 },
      { name: 'Size', value: 'UK 11', stock: 20 },
    ],
    hasVariants: true,
  },
  {
    name: "Levi's 511 Slim Fit Jeans",
    slug: 'levis-511-slim-fit-jeans',
    description: "Levi's 511 Slim jeans are the perfect everyday option. Made with soft stretch denim, they sit below the waist and are slim through the thigh, knee, and leg opening.",
    shortDescription: "Classic slim fit jeans with stretch denim",
    price: 2799, comparePrice: 3999,
    category: categoryMap['fashion'], brand: "Levi's",
    tags: ['jeans', 'levis', 'denim', 'men'],
    stock: 350, sku: 'LEVI-511-SLIM',
    images: [{ public_id: 'levis', url: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=800', alt: 'Levis Jeans' }],
    seller: sellerId, status: 'active',
    ratings: { average: 4.4, count: 3421, distribution: { 1: 102, 2: 145, 3: 374, 4: 900, 5: 1900 } },
    soldCount: 2800, views: 22100,
  },
  // Home & Kitchen
  {
    name: 'Instant Pot Duo 7-in-1 Electric Pressure Cooker',
    slug: 'instant-pot-duo-7-in-1',
    description: 'The Instant Pot Duo is the world\'s best-selling multi-cooker. Replace 7 kitchen appliances: pressure cooker, slow cooker, rice cooker, steamer, sauté pan, yogurt maker & warmer.',
    shortDescription: '7-in-1 multi-cooker replacing 7 kitchen appliances',
    price: 7499, comparePrice: 9999,
    category: categoryMap['home-kitchen'], brand: 'Instant Pot',
    tags: ['pressure cooker', 'kitchen', 'instant pot', 'cooking'],
    stock: 80, sku: 'INST-POT-DUO7',
    images: [{ public_id: 'instant-pot', url: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800', alt: 'Instant Pot' }],
    seller: sellerId, status: 'active',
    ratings: { average: 4.6, count: 8921, distribution: { 1: 150, 2: 200, 3: 671, 4: 2400, 5: 5500 } },
    soldCount: 4500, views: 45000,
  },
  // Books
  {
    name: 'Atomic Habits by James Clear',
    slug: 'atomic-habits-james-clear',
    description: 'No matter your goals, Atomic Habits offers a proven framework for improving every day. James Clear reveals practical strategies that will teach you exactly how to form good habits, break bad ones, and master the tiny behaviors that lead to remarkable results.',
    shortDescription: '#1 New York Times bestseller on habit formation',
    price: 349, comparePrice: 499,
    category: categoryMap['books'], brand: 'Penguin',
    tags: ['self-help', 'habits', 'productivity', 'bestseller'],
    stock: 500, sku: 'BOOK-ATOMIC-HABITS',
    images: [{ public_id: 'atomic-habits', url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800', alt: 'Atomic Habits Book' }],
    seller: sellerId, status: 'active',
    ratings: { average: 4.8, count: 15234, distribution: { 1: 234, 2: 300, 3: 800, 4: 3900, 5: 10000 } },
    soldCount: 12000, views: 89000,
  },
  // Sports
  {
    name: 'Yoga Mat Premium Non-Slip',
    slug: 'yoga-mat-premium-non-slip',
    description: 'Professional-grade yoga mat with alignment lines. Extra thick 6mm cushioning, eco-friendly TPE material, superior grip texture. Includes carrying strap.',
    shortDescription: 'Professional 6mm yoga mat with alignment lines',
    price: 1299, comparePrice: 1999,
    category: categoryMap['sports'], brand: 'YogaEase',
    tags: ['yoga', 'fitness', 'mat', 'exercise'],
    stock: 250, sku: 'YOGA-MAT-PREM',
    images: [{ public_id: 'yoga-mat', url: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800', alt: 'Yoga Mat' }],
    seller: sellerId, status: 'active',
    ratings: { average: 4.5, count: 4523, distribution: { 1: 89, 2: 133, 3: 401, 4: 1400, 5: 2500 } },
    soldCount: 3200, views: 34000,
  },
  // Beauty
  {
    name: 'The Ordinary Hyaluronic Acid 2% + B5',
    slug: 'the-ordinary-hyaluronic-acid',
    description: 'Multi-depth hyaluronic acid formula with vitamin B5 for exceptional hydration. Supports multiple layers of skin with surface hyaluronic acid.',
    shortDescription: 'Multi-depth hyaluronic acid serum for intense hydration',
    price: 690, comparePrice: 890,
    category: categoryMap['beauty'], brand: 'The Ordinary',
    tags: ['skincare', 'serum', 'hyaluronic acid', 'hydration'],
    stock: 400, sku: 'ORDI-HA2-B5',
    images: [{ public_id: 'serum', url: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800', alt: 'Hyaluronic Acid Serum' }],
    seller: sellerId, status: 'active', isFeatured: true,
    ratings: { average: 4.4, count: 7823, distribution: { 1: 200, 2: 323, 3: 900, 4: 2400, 5: 4000 } },
    soldCount: 6000, views: 67000,
  },
];

const coupons = [
  {
    code: 'WELCOME10',
    description: '10% off your first order',
    type: 'percentage',
    value: 10,
    maxDiscount: 500,
    minOrderAmount: 299,
    validFrom: new Date(),
    validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    isActive: true,
  },
  {
    code: 'FLAT200',
    description: 'Flat ₹200 off on orders above ₹999',
    type: 'fixed',
    value: 200,
    minOrderAmount: 999,
    validFrom: new Date(),
    validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    isActive: true,
  },
  {
    code: 'FREESHIP',
    description: 'Free shipping on any order',
    type: 'free_shipping',
    value: 0,
    minOrderAmount: 0,
    validFrom: new Date(),
    validUntil: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
    isActive: true,
  },
];

const seed = async () => {
  try {
    await connectDB();

    // Clear existing data
    console.log('🧹 Clearing existing data...');
    const collections = ['users', 'products', 'categories', 'coupons', 'carts', 'orders', 'reviews', 'notifications', 'sellerprofiles'];
    for (const col of collections) {
      try { await mongoose.connection.collection(col).deleteMany({}); } catch {}
    }

    // Create users
    console.log('👤 Creating users...');
    const createdUsers = [];
    for (const u of users) {
      const user = new User(u);
      await user.save();
      createdUsers.push(user);
      console.log(`  ✅ ${u.role}: ${u.email} / ${u.password}`);
    }

    const adminUser = createdUsers[0];
    const sellerUser = createdUsers[1];

    // Create seller profile
    const SellerProfile = mongoose.model('SellerProfile');
    await SellerProfile.create({
      user: sellerUser._id,
      storeName: 'TechMart India',
      storeDescription: 'Your trusted electronics and lifestyle store',
      status: 'approved',
      approvedAt: new Date(),
      approvedBy: adminUser._id,
    });

    // Create categories
    console.log('📂 Creating categories...');
    const Category = mongoose.model('Category');
    const categoryMap = {};
    for (const cat of categories) {
      const created = await Category.create(cat);
      categoryMap[cat.slug] = created._id;
    }

    // Create products
    console.log('📦 Creating products...');
    const productData = getProducts(categoryMap, sellerUser._id);
    const createdProducts = await Product.insertMany(productData);
    console.log(`  ✅ ${createdProducts.length} products created`);

    // Create coupons
    console.log('🎫 Creating coupons...');
    const Coupon = mongoose.model('Coupon');
    await Coupon.insertMany(coupons.map(c => ({ ...c, createdBy: adminUser._id })));

    // Create sample cart for customer
    const Cart = mongoose.model('Cart');
    await Cart.create({
      user: createdUsers[2]._id,
      items: [
        { product: createdProducts[0]._id, quantity: 1, price: createdProducts[0].price },
        { product: createdProducts[2]._id, quantity: 2, price: createdProducts[2].price },
      ],
    });

    // Create sample reviews
    const Review = mongoose.model('Review');
    await Review.create([
      {
        product: createdProducts[0]._id,
        user: createdUsers[2]._id,
        rating: 5,
        title: 'Absolutely amazing phone!',
        comment: 'The camera quality is outstanding and the battery life is excellent. Best iPhone I have ever owned.',
        isVerifiedPurchase: true,
        helpfulVotes: 23,
      },
      {
        product: createdProducts[2]._id,
        user: createdUsers[3]._id,
        rating: 5,
        title: 'Worth every penny',
        comment: 'The noise cancellation is phenomenal. Perfect for working from home or traveling.',
        isVerifiedPurchase: true,
        helpfulVotes: 45,
      },
    ]);

    console.log('\n✅ Database seeded successfully!\n');
    console.log('🔐 Login credentials:');
    console.log('  Admin:   admin@shophub.com / Admin@1234');
    console.log('  Seller:  seller@shophub.com / Seller@1234');
    console.log('  User:    user@shophub.com / User@1234');
    console.log('\n🎫 Test Coupons: WELCOME10, FLAT200, FREESHIP\n');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  }
};

seed();
