/**
 * @file services/notification.service.js
 */
const mongoose = require('mongoose');
const { emitToUser } = require('../config/socket');

exports.createNotification = async (userId, type, title, message, data = {}) => {
  try {
    const Notification = mongoose.model('Notification');
    const notification = await Notification.create({ user: userId, type, title, message, data });
    // Push real-time
    try { emitToUser(userId.toString(), 'notification:new', notification); } catch {}
    return notification;
  } catch (err) {
    // Non-blocking
  }
};
