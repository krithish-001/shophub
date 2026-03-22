/**
 * @file pages/OrderSuccess.js
 */
import React from 'react';
import { useParams, Link } from 'react-router-dom';
export const OrderSuccess = () => {
  const { orderId } = useParams();
  return (
    <div className="page-container text-center py-20 animate-slide-up">
      <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-5 animate-pulse-once">
        <span className="text-4xl">✅</span>
      </div>
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">Order Placed!</h1>
      <p className="text-gray-500 dark:text-slate-400 mb-2">Your order has been placed successfully.</p>
      <p className="text-gray-500 dark:text-slate-400 mb-8">You'll receive a confirmation email shortly.</p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link to={`/orders/${orderId}`} className="btn-primary px-8 py-3">Track Order</Link>
        <Link to="/products" className="btn-secondary px-8 py-3">Continue Shopping</Link>
      </div>
    </div>
  );
};
export default OrderSuccess;
