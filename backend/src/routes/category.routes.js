/**
 * @file routes/category.routes.js
 */
const router = require('express').Router();
const { protect, restrictTo } = require('../middleware/auth');
const mongoose = require('mongoose');
const AppError = require('../utils/AppError');

router.get('/', async (req, res) => {
  const Category = mongoose.model('Category');
  const categories = await Category.find({ isActive: true, parent: null })
    .populate({ path: 'children', match: { isActive: true }, select: 'name slug image' })
    .sort({ sortOrder: 1, name: 1 })
    .lean();
  res.json({ success: true, categories });
});

router.get('/:slug', async (req, res, next) => {
  const Category = mongoose.model('Category');
  const cat = await Category.findOne({ slug: req.params.slug, isActive: true })
    .populate('parent', 'name slug')
    .populate({ path: 'children', match: { isActive: true }, select: 'name slug image' });
  if (!cat) return next(new AppError('Category not found', 404));
  res.json({ success: true, category: cat });
});

router.post('/', protect, restrictTo('admin'), async (req, res) => {
  const Category = mongoose.model('Category');
  const cat = await Category.create(req.body);
  res.status(201).json({ success: true, category: cat });
});

router.put('/:id', protect, restrictTo('admin'), async (req, res, next) => {
  const Category = mongoose.model('Category');
  const cat = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!cat) return next(new AppError('Category not found', 404));
  res.json({ success: true, category: cat });
});

router.delete('/:id', protect, restrictTo('admin'), async (req, res, next) => {
  const Category = mongoose.model('Category');
  await Category.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Category deleted' });
});

module.exports = router;
