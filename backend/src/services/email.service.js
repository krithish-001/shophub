/**
 * @file services/email.service.js
 * @description Nodemailer-based email service with HTML templates.
 */
const nodemailer = require('nodemailer');
const logger = require('../utils/logger');

const createTransporter = () => nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});

const baseTemplate = (content) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f5f5f5; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 40px auto; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 32px; text-align: center; }
    .header h1 { color: white; margin: 0; font-size: 28px; font-weight: 700; }
    .header p { color: rgba(255,255,255,0.85); margin: 8px 0 0; }
    .body { padding: 32px; }
    .body h2 { color: #1a1a1a; margin-top: 0; }
    .body p { color: #555; line-height: 1.6; }
    .btn { display: inline-block; background: #667eea; color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; margin: 20px 0; }
    .order-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    .order-table th { background: #f8f9fa; padding: 12px; text-align: left; font-size: 13px; color: #666; }
    .order-table td { padding: 12px; border-bottom: 1px solid #eee; color: #333; }
    .total-row td { font-weight: 700; font-size: 16px; color: #1a1a1a; }
    .footer { background: #f8f9fa; padding: 20px 32px; text-align: center; color: #999; font-size: 13px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🛍️ ShopHub</h1>
      <p>Your one-stop shopping destination</p>
    </div>
    <div class="body">${content}</div>
    <div class="footer">
      <p>© ${new Date().getFullYear()} ShopHub. All rights reserved.</p>
      <p>This email was sent to you because you have an account with ShopHub.</p>
    </div>
  </div>
</body>
</html>`;

const sendEmail = async ({ to, subject, html }) => {
  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: `"${process.env.FROM_NAME || 'ShopHub'}" <${process.env.FROM_EMAIL}>`,
      to,
      subject,
      html,
    });
    logger.info(`Email sent to ${to}: ${subject}`);
  } catch (err) {
    logger.error('Email send failed:', err.message);
    throw err;
  }
};

exports.sendEmailVerification = async (user, verifyUrl) => {
  const html = baseTemplate(`
    <h2>Verify Your Email 📧</h2>
    <p>Hi ${user.name},</p>
    <p>Thank you for registering with ShopHub! Please verify your email address to activate your account.</p>
    <a href="${verifyUrl}" class="btn">Verify Email Address</a>
    <p>This link expires in 24 hours. If you didn't create an account, please ignore this email.</p>
  `);
  await sendEmail({ to: user.email, subject: 'Verify your ShopHub account', html });
};

exports.sendPasswordReset = async (user, resetUrl) => {
  const html = baseTemplate(`
    <h2>Reset Your Password 🔐</h2>
    <p>Hi ${user.name},</p>
    <p>You requested to reset your password. Click the button below to set a new password.</p>
    <a href="${resetUrl}" class="btn">Reset Password</a>
    <p>This link expires in 30 minutes. If you didn't request this, please ignore this email.</p>
  `);
  await sendEmail({ to: user.email, subject: 'Password reset request - ShopHub', html });
};

exports.sendPasswordChanged = async (user) => {
  const html = baseTemplate(`
    <h2>Password Changed ✅</h2>
    <p>Hi ${user.name},</p>
    <p>Your password has been changed successfully. If you didn't make this change, please contact our support immediately.</p>
  `);
  await sendEmail({ to: user.email, subject: 'Your password was changed - ShopHub', html });
};

exports.sendOrderConfirmation = async (user, order) => {
  const itemsHtml = order.items.map(item => `
    <tr>
      <td>${item.name}</td>
      <td>${item.quantity}</td>
      <td>₹${item.price.toLocaleString()}</td>
      <td>₹${(item.price * item.quantity).toLocaleString()}</td>
    </tr>
  `).join('');

  const html = baseTemplate(`
    <h2>Order Confirmed! 🎉</h2>
    <p>Hi ${user.name},</p>
    <p>Your order <strong>#${order.orderNumber}</strong> has been placed successfully.</p>
    <table class="order-table">
      <thead><tr><th>Product</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead>
      <tbody>
        ${itemsHtml}
        <tr class="total-row">
          <td colspan="3">Order Total</td>
          <td>₹${order.pricing.total.toLocaleString()}</td>
        </tr>
      </tbody>
    </table>
    <p><strong>Shipping to:</strong> ${order.shippingAddress.fullName}, ${order.shippingAddress.line1}, ${order.shippingAddress.city}, ${order.shippingAddress.state} - ${order.shippingAddress.pincode}</p>
  `);
  await sendEmail({ to: user.email, subject: `Order Confirmed #${order.orderNumber} - ShopHub`, html });
};
