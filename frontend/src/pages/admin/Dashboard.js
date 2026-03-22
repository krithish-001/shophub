/**
 * @file pages/admin/Dashboard.js
 */
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const StatCard = ({ label, value, icon, color, sub, link }) => (
  <Link to={link || '#'} className={`card p-5 border-l-4 ${color} hover:shadow-md transition-shadow block`}>
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-500 dark:text-slate-400">{label}</p>
        <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{value}</p>
        {sub && <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">{sub}</p>}
      </div>
      <span className="text-3xl">{icon}</span>
    </div>
  </Link>
);

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getDashboard().then(r => setData(r.data.dashboard)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center items-center h-64"><LoadingSpinner size="lg" /></div>;
  if (!data) return null;

  const { stats, revenueData, orderStatusBreakdown, topSellingProducts, recentOrders, lowStockProducts } = data;

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Welcome back, Admin!</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Revenue" value={`₹${(stats.totalRevenue || 0).toLocaleString()}`} icon="💰" color="border-green-500" link="/admin/orders" />
        <StatCard label="Total Orders" value={(stats.totalOrders || 0).toLocaleString()} icon="🛍️" color="border-blue-500" sub={`${stats.pendingOrders} pending`} link="/admin/orders" />
        <StatCard label="Total Users" value={(stats.totalUsers || 0).toLocaleString()} icon="👥" color="border-purple-500" sub={`+${stats.newUsersThisMonth} this month`} link="/admin/users" />
        <StatCard label="Products" value={(stats.totalProducts || 0).toLocaleString()} icon="📦" color="border-orange-500" sub={`${stats.pendingProducts} pending approval`} link="/admin/products" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart (simple visualization) */}
        <div className="lg:col-span-2 card p-5">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Revenue (Last 30 Days)</h2>
          {revenueData?.length > 0 ? (
            <div className="flex items-end gap-1 h-32">
              {revenueData.map((d, i) => {
                const max = Math.max(...revenueData.map(r => r.revenue || 0));
                const h = max > 0 ? ((d.revenue / max) * 100) : 0;
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1" title={`${d._id}: ₹${d.revenue?.toLocaleString()}`}>
                    <div className="w-full bg-blue-500 dark:bg-blue-400 rounded-t transition-all hover:bg-blue-600" style={{ height: `${Math.max(h, 4)}%` }} />
                  </div>
                );
              })}
            </div>
          ) : <p className="text-gray-400 text-sm text-center py-12">No revenue data yet</p>}
        </div>

        {/* Order Status */}
        <div className="card p-5">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Order Status</h2>
          <div className="space-y-2.5">
            {(orderStatusBreakdown || []).map(({ _id, count }) => (
              <div key={_id} className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-slate-400 capitalize">{(_id || '').replace(/_/g, ' ')}</span>
                <span className="badge bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-slate-300 font-semibold">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Products */}
        <div className="card p-5">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Top Selling Products</h2>
          <div className="space-y-3">
            {(topSellingProducts || []).map((p, i) => (
              <div key={p._id} className="flex items-center gap-3">
                <span className="text-lg font-bold text-gray-400 w-5">{i + 1}</span>
                <img src={p.images?.[0]?.url || 'https://via.placeholder.com/40'} alt="" className="w-10 h-10 rounded-lg object-cover bg-gray-100" onError={e => e.target.src='https://via.placeholder.com/40'} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{p.name}</p>
                  <p className="text-xs text-gray-500 dark:text-slate-400">{p.soldCount} sold</p>
                </div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">₹{p.price?.toLocaleString()}</p>
              </div>
            ))}
            {!topSellingProducts?.length && <p className="text-gray-400 text-sm text-center py-4">No data yet</p>}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="card p-5">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-semibold text-gray-900 dark:text-white">Recent Orders</h2>
            <Link to="/admin/orders" className="text-xs text-blue-600 hover:underline">View All</Link>
          </div>
          <div className="space-y-3">
            {(recentOrders || []).map(order => (
              <div key={order._id} className="flex items-center justify-between gap-3 py-1.5 border-b border-gray-50 dark:border-slate-700 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">#{order.orderNumber}</p>
                  <p className="text-xs text-gray-500 dark:text-slate-400">{order.user?.name || 'Unknown'}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">₹{order.pricing?.total?.toLocaleString()}</p>
                  <span className="text-xs capitalize text-gray-500 dark:text-slate-400">{order.status?.replace(/_/g, ' ')}</span>
                </div>
              </div>
            ))}
            {!recentOrders?.length && <p className="text-gray-400 text-sm text-center py-4">No orders yet</p>}
          </div>
        </div>
      </div>

      {/* Low Stock Alert */}
      {lowStockProducts?.length > 0 && (
        <div className="card p-5">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <span>⚠️</span> Low Stock Products
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            {lowStockProducts.map(p => (
              <div key={p._id} className="flex items-center gap-2 bg-orange-50 dark:bg-orange-900/10 border border-orange-200 dark:border-orange-700 rounded-lg p-2">
                <img src={p.images?.[0]?.url || 'https://via.placeholder.com/30'} alt="" className="w-8 h-8 rounded object-cover" onError={e => e.target.src='https://via.placeholder.com/30'} />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-gray-900 dark:text-white truncate">{p.name}</p>
                  <p className="text-xs text-orange-600 font-semibold">{p.stock} left</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
