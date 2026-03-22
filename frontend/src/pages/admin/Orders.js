/**
 * @file pages/admin/Orders.js
 */
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI, orderAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

export const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  const load = () => { setLoading(true); adminAPI.getProducts ? orderAPI.getAll({ limit: 50, status: statusFilter || undefined }).then(r => setOrders(r.data.orders || [])).finally(() => setLoading(false)) : setLoading(false); };

  useEffect(() => {
    setLoading(true);
    // Use admin endpoint
    fetch('/api/v1/admin/orders' + (statusFilter ? `?status=${statusFilter}` : ''), {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    }).then(r => r.json()).then(d => setOrders(d.orders || [])).finally(() => setLoading(false));
  }, [statusFilter]);

  const updateStatus = async (id, status) => {
    try { await orderAPI.updateStatus(id, { status }); toast.success('Status updated'); load(); }
    catch (err) { toast.error(err.message); }
  };

  const STATUS_OPTIONS = ['confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'];

  return (
    <div className="p-6 space-y-5 animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Order Management</h1>
      <div className="flex gap-2 overflow-x-auto">
        {['', 'placed', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map(s => (
          <button key={s} onClick={() => setStatusFilter(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${statusFilter === s ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-slate-300'}`}>
            {s || 'All'}
          </button>
        ))}
      </div>
      {loading ? <LoadingSpinner /> : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-slate-700">
                <tr>{['Order', 'Customer', 'Date', 'Amount', 'Payment', 'Status', 'Actions'].map(h => <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-slate-400 uppercase">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                {orders.map(order => (
                  <tr key={order._id} className="hover:bg-gray-50 dark:hover:bg-slate-700/50">
                    <td className="px-4 py-3 font-medium text-blue-600">#{order.orderNumber}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-slate-400">{order.user?.name || 'N/A'}</td>
                    <td className="px-4 py-3 text-gray-500 dark:text-slate-400 whitespace-nowrap">{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">₹{order.pricing?.total?.toLocaleString()}</td>
                    <td className="px-4 py-3"><span className={`badge text-xs ${order.payment?.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{order.payment?.status}</span></td>
                    <td className="px-4 py-3">
                      <select value={order.status} onChange={e => updateStatus(order._id, e.target.value)}
                        className="text-xs border border-gray-200 dark:border-slate-600 rounded-lg px-2 py-1 bg-white dark:bg-slate-700 text-gray-900 dark:text-white">
                        <option value={order.status}>{order.status.replace(/_/g, ' ')}</option>
                        {STATUS_OPTIONS.filter(s => s !== order.status).map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <Link to={`/orders/${order._id}`} className="text-xs text-blue-600 hover:underline">View</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!orders.length && <p className="text-center text-gray-400 py-8">No orders found</p>}
          </div>
        </div>
      )}
    </div>
  );
};
export default AdminOrders;
