/**
 * @file pages/Orders.js
 */
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { orderAPI } from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';

const STATUS_COLORS = { placed: 'bg-blue-100 text-blue-700', confirmed: 'bg-indigo-100 text-indigo-700', processing: 'bg-yellow-100 text-yellow-700', shipped: 'bg-orange-100 text-orange-700', out_for_delivery: 'bg-purple-100 text-purple-700', delivered: 'bg-green-100 text-green-700', cancelled: 'bg-red-100 text-red-700', returned: 'bg-gray-100 text-gray-700', refunded: 'bg-teal-100 text-teal-700' };

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    orderAPI.getAll({ status: filter || undefined }).then(r => setOrders(r.data.orders || [])).finally(() => setLoading(false));
  }, [filter]);

  if (loading) return <div className="page-container flex justify-center py-20"><LoadingSpinner size="lg" /></div>;

  return (
    <div className="page-container animate-fade-in">
      <h1 className="section-title mb-6">My Orders</h1>
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {['', 'placed', 'confirmed', 'shipped', 'delivered', 'cancelled'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${filter === s ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-600'}`}>
            {s || 'All'}
          </button>
        ))}
      </div>
      {orders.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-5xl mb-4">📦</p>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No orders yet</h3>
          <Link to="/products" className="btn-primary inline-block mt-2">Start Shopping</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <Link key={order._id} to={`/orders/${order._id}`} className="card p-4 hover:shadow-md transition-shadow block">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">#{order.orderNumber}</p>
                  <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                </div>
                <span className={`badge ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-700'} capitalize`}>{order.status?.replace(/_/g, ' ')}</span>
              </div>
              <div className="flex gap-2 mt-3 overflow-x-auto">
                {order.items?.slice(0, 3).map(item => (
                  <img key={item._id} src={item.image || 'https://via.placeholder.com/50'} alt={item.name} className="w-12 h-12 rounded-lg object-cover bg-gray-100 flex-shrink-0" onError={e => e.target.src='https://via.placeholder.com/50'} title={item.name} />
                ))}
                {order.items?.length > 3 && <div className="w-12 h-12 rounded-lg bg-gray-100 dark:bg-slate-700 flex items-center justify-center text-xs text-gray-500 flex-shrink-0">+{order.items.length - 3}</div>}
              </div>
              <div className="flex justify-between items-center mt-3">
                <p className="text-sm text-gray-600 dark:text-slate-400">{order.items?.length} {order.items?.length === 1 ? 'item' : 'items'}</p>
                <p className="font-bold text-gray-900 dark:text-white">₹{order.pricing?.total?.toLocaleString()}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;
