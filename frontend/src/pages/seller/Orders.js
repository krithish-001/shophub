/**
 * @file pages/seller/Orders.js
 */
import React, { useEffect, useState } from 'react';
import { orderAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const SellerOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  const load = () => {
    setLoading(true);
    fetch(`/api/v1/sellers/orders${statusFilter ? `?status=${statusFilter}` : ''}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    }).then(r => r.json()).then(d => setOrders(d.orders || [])).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [statusFilter]);

  const updateStatus = async (id, status, extra = {}) => {
    try {
      await orderAPI.updateStatus(id, { status, ...extra });
      toast.success('Order status updated');
      load();
    } catch (err) { toast.error(err.message); }
  };

  const getNextStatus = (current) => {
    const flow = { confirmed: 'processing', processing: 'shipped', shipped: 'out_for_delivery', out_for_delivery: 'delivered' };
    return flow[current];
  };

  if (loading) return <div className="flex justify-center items-center h-64"><LoadingSpinner size="lg" /></div>;

  return (
    <div className="p-6 space-y-5 animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Orders</h1>
      <div className="flex gap-2 overflow-x-auto">
        {['', 'placed', 'confirmed', 'processing', 'shipped', 'delivered'].map(s => (
          <button key={s} onClick={() => setStatusFilter(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${statusFilter === s ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-slate-300'}`}>
            {s || 'All'}
          </button>
        ))}
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-5xl mb-4">🛍️</p>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">No orders found</h3>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order._id} className="card p-5 space-y-3">
              <div className="flex flex-wrap justify-between items-start gap-3">
                <div>
                  <p className="font-bold text-gray-900 dark:text-white">#{order.orderNumber}</p>
                  <p className="text-xs text-gray-500 dark:text-slate-400">{new Date(order.createdAt).toLocaleDateString()} · {order.user?.name}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`badge text-xs capitalize ${
                    order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                    order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                    'bg-blue-100 text-blue-700'
                  }`}>{order.status?.replace(/_/g, ' ')}</span>
                  <span className="font-bold text-gray-900 dark:text-white">₹{order.pricing?.total?.toLocaleString()}</span>
                </div>
              </div>

              {/* Items */}
              <div className="flex gap-2 overflow-x-auto">
                {order.items?.map(item => (
                  <div key={item._id} className="flex-shrink-0 flex items-center gap-2 bg-gray-50 dark:bg-slate-700 rounded-lg px-3 py-2">
                    <img src={item.image || 'https://via.placeholder.com/32'} alt="" className="w-8 h-8 rounded object-cover" onError={e => e.target.src='https://via.placeholder.com/32'} />
                    <div>
                      <p className="text-xs font-medium text-gray-900 dark:text-white max-w-32 truncate">{item.name}</p>
                      <p className="text-xs text-gray-500">×{item.quantity} · ₹{item.price?.toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Shipping address */}
              <p className="text-xs text-gray-500 dark:text-slate-400">
                📍 {order.shippingAddress?.fullName}, {order.shippingAddress?.city}, {order.shippingAddress?.pincode}
              </p>

              {/* Action buttons */}
              {getNextStatus(order.status) && (
                <div className="flex gap-2">
                  {order.status === 'processing' ? (
                    <button onClick={() => {
                      const tracking = prompt('Enter tracking number:');
                      const carrier = prompt('Enter carrier name:');
                      if (tracking && carrier) updateStatus(order._id, 'shipped', { trackingNumber: tracking, carrier });
                    }} className="btn-primary text-xs py-2 px-4">
                      Mark as Shipped
                    </button>
                  ) : (
                    <button onClick={() => updateStatus(order._id, getNextStatus(order.status))}
                      className="btn-primary text-xs py-2 px-4 capitalize">
                      Mark as {getNextStatus(order.status)?.replace(/_/g, ' ')}
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SellerOrders;
