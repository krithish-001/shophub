/**
 * @file pages/OrderDetail.js
 */
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { orderAPI } from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const STATUS_STEPS = ['placed', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered'];

const OrderDetail = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    orderAPI.getOne(id).then(r => setOrder(r.data.order)).finally(() => setLoading(false));
  }, [id]);

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    setCancelling(true);
    try {
      const res = await orderAPI.cancel(id, 'Cancelled by customer');
      setOrder(res.data.order);
      toast.success('Order cancelled');
    } catch (err) { toast.error(err.message); }
    finally { setCancelling(false); }
  };

  if (loading) return <div className="page-container flex justify-center py-20"><LoadingSpinner size="lg" /></div>;
  if (!order) return <div className="page-container text-center py-20"><p className="text-5xl mb-4">❌</p><h2 className="text-xl font-bold">Order not found</h2></div>;

  const currentStep = STATUS_STEPS.indexOf(order.status);
  const canCancel = ['placed', 'confirmed', 'processing'].includes(order.status);

  return (
    <div className="page-container animate-fade-in max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/orders" className="text-blue-600 hover:underline text-sm">← My Orders</Link>
        <span className="text-gray-300">/</span>
        <span className="text-sm text-gray-600 dark:text-slate-400">#{order.orderNumber}</span>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          {/* Status tracker */}
          {order.status !== 'cancelled' && (
            <div className="card p-5">
              <h2 className="font-semibold text-gray-900 dark:text-white mb-5">Order Status</h2>
              <div className="relative">
                <div className="absolute top-4 left-4 right-4 h-0.5 bg-gray-200 dark:bg-slate-700" />
                <div className="absolute top-4 left-4 h-0.5 bg-blue-600 transition-all duration-500" style={{ width: `${Math.max(0, currentStep) / (STATUS_STEPS.length - 1) * 100}%` }} />
                <div className="relative flex justify-between">
                  {STATUS_STEPS.map((step, i) => {
                    const done = i < currentStep;
                    const active = i === currentStep;
                    return (
                      <div key={step} className="flex flex-col items-center gap-2">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center z-10 transition-all ${done ? 'bg-blue-600 text-white' : active ? 'bg-blue-600 text-white ring-4 ring-blue-100 dark:ring-blue-900/30' : 'bg-white dark:bg-slate-800 border-2 border-gray-200 dark:border-slate-600'}`}>
                          {done ? <span className="text-xs">✓</span> : <span className={`w-2.5 h-2.5 rounded-full ${active ? 'bg-white' : 'bg-gray-300 dark:bg-slate-600'}`} />}
                        </div>
                        <span className={`text-xs font-medium capitalize text-center max-w-14 leading-tight ${active ? 'text-blue-600' : done ? 'text-gray-600 dark:text-slate-400' : 'text-gray-400 dark:text-slate-500'}`}>{step.replace(/_/g, ' ')}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Items */}
          <div className="card p-5">
            <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Order Items</h2>
            <div className="space-y-3">
              {order.items?.map(item => (
                <div key={item._id} className="flex gap-3 items-center">
                  <img src={item.image || 'https://via.placeholder.com/60'} alt={item.name} className="w-14 h-14 rounded-xl object-cover bg-gray-100" onError={e => e.target.src='https://via.placeholder.com/60'} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white line-clamp-1">{item.name}</p>
                    {item.variant && <p className="text-xs text-gray-500">{item.variant.name}: {item.variant.value}</p>}
                    <p className="text-xs text-gray-500 dark:text-slate-400">Qty: {item.quantity} × ₹{item.price?.toLocaleString()}</p>
                  </div>
                  <p className="font-semibold text-sm text-gray-900 dark:text-white">₹{(item.price * item.quantity)?.toLocaleString()}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Delivery Address */}
          <div className="card p-5">
            <h2 className="font-semibold text-gray-900 dark:text-white mb-3">Delivery Address</h2>
            <p className="text-sm font-medium text-gray-900 dark:text-white">{order.shippingAddress?.fullName}</p>
            <p className="text-sm text-gray-600 dark:text-slate-400">{order.shippingAddress?.line1}{order.shippingAddress?.line2 ? `, ${order.shippingAddress.line2}` : ''}</p>
            <p className="text-sm text-gray-600 dark:text-slate-400">{order.shippingAddress?.city}, {order.shippingAddress?.state} — {order.shippingAddress?.pincode}</p>
            <p className="text-sm text-gray-600 dark:text-slate-400 mt-1">📞 {order.shippingAddress?.phone}</p>
          </div>
        </div>

        {/* Summary */}
        <div className="space-y-4">
          <div className="card p-4 space-y-3">
            <h3 className="font-semibold text-gray-900 dark:text-white">Payment Summary</h3>
            <div className="space-y-2 text-sm text-gray-600 dark:text-slate-400">
              <div className="flex justify-between"><span>Subtotal</span><span>₹{order.pricing?.subtotal?.toLocaleString()}</span></div>
              <div className="flex justify-between"><span>Shipping</span><span>{order.pricing?.shippingCost === 0 ? 'FREE' : `₹${order.pricing?.shippingCost}`}</span></div>
              <div className="flex justify-between"><span>Tax</span><span>₹{order.pricing?.taxAmount?.toLocaleString()}</span></div>
              {order.pricing?.couponDiscount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-₹{order.pricing.couponDiscount?.toLocaleString()}</span></div>}
              <div className="border-t border-gray-100 dark:border-slate-700 pt-2 flex justify-between font-bold text-gray-900 dark:text-white">
                <span>Total</span><span>₹{order.pricing?.total?.toLocaleString()}</span>
              </div>
            </div>
            <div className="bg-gray-50 dark:bg-slate-700/30 rounded-lg p-3 text-sm">
              <p className="text-gray-600 dark:text-slate-400">Payment: <span className="font-medium text-gray-900 dark:text-white capitalize">{order.payment?.method}</span></p>
              <p className="text-gray-600 dark:text-slate-400 mt-0.5">Status: <span className={`font-medium ${order.payment?.status === 'paid' ? 'text-green-600' : 'text-orange-600'} capitalize`}>{order.payment?.status}</span></p>
            </div>
          </div>

          {canCancel && (
            <button onClick={handleCancel} disabled={cancelling} className="w-full border-2 border-red-500 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 py-2.5 rounded-xl text-sm font-semibold transition-colors disabled:opacity-40">
              {cancelling ? 'Cancelling...' : '✕ Cancel Order'}
            </button>
          )}
          {order.status === 'delivered' && (
            <Link to={`/products`} className="block w-full text-center btn-primary py-2.5 text-sm">Buy Again</Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
