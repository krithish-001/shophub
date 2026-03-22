/**
 * @file routes/auth.routes.js
 */
const router = require('express').Router();
const { protect } = require('../middleware/auth');
const {
  register, login, googleAuth, logout, forgotPassword,
  resetPassword, verifyEmail, getMe, refreshToken
} = require('../controllers/auth.controller');
const { validate, registerRules, loginRules } = require('../validators/auth.validator');

router.post('/register', registerRules, validate, register);
router.post('/login', loginRules, validate, login);
router.post('/google', googleAuth);
router.post('/logout', protect, logout);
router.post('/forgot-password', forgotPassword);
router.put('/reset-password/:token', resetPassword);
router.get('/verify-email/:token', verifyEmail);
router.get('/me', protect, getMe);
router.post('/refresh', protect, refreshToken);

module.exports = router;
