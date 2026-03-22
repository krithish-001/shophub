/**
 * @file routes/notification.routes.js
 */
const router = require('express').Router();
const { protect } = require('../middleware/auth');
const mongoose = require('mongoose');

router.use(protect);

router.get('/', async (req, res) => {
  const Notification = mongoose.model('Notification');
  const page = parseInt(req.query.page) || 1;
  const limit = 20;
  const [notifications, unreadCount] = await Promise.all([
    Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Notification.countDocuments({ user: req.user._id, isRead: false }),
  ]);
  res.json({ success: true, notifications, unreadCount });
});

router.put('/read-all', async (req, res) => {
  const Notification = mongoose.model('Notification');
  await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true, readAt: new Date() });
  res.json({ success: true, message: 'All marked as read' });
});

router.put('/:id/read', async (req, res) => {
  const Notification = mongoose.model('Notification');
  await Notification.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { isRead: true, readAt: new Date() });
  res.json({ success: true });
});

router.delete('/:id', async (req, res) => {
  const Notification = mongoose.model('Notification');
  await Notification.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  res.json({ success: true });
});

module.exports = router;
