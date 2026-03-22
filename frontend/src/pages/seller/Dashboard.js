/**
 * @file pages/seller/Dashboard.js
 */
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { productAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const SellerDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/v1/sellers/analytics', { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
      .then(r => r.json()).then(d => setAnalytics(d.analytics)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center items-center h-64"><LoadingSpinner size="lg" /></div>;

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Seller Dashboard</h1>
        <Link to="/seller/products/add" className="btn-primary">+ Add Product</Link>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'My Products', value: analytics?.totalProducts || 0, icon: '📦', link: '/seller/products' },
          { label: 'Pending Orders', value: analytics?.pendingOrders || 0, icon: '⏳', link: '/seller/orders' },
        ].map(s => (
          <Link key={s.label} to={s.link} className="card p-5 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div><p className="text-sm text-gray-500 dark:text-slate-400">{s.label}</p><p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{s.value}</p></div>
              <span className="text-3xl">{s.icon}</span>
            </div>
          </Link>
        ))}
      </div>
      {analytics?.topProducts?.length > 0 && (
        <div className="card p-5">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Top Selling Products</h2>
          <div className="space-y-3">
            {analytics.topProducts.map((p, i) => (
              <div key={p._id} className="flex items-center gap-3">
                <span className="text-gray-400 font-bold w-5">{i+1}</span>
                <img src={p.images?.[0]?.url} alt="" className="w-10 h-10 rounded-lg object-cover" onError={e => e.target.src='https://via.placeholder.com/40'} />
                <div className="flex-1 min-w-0"><p className="font-medium text-sm truncate text-gray-900 dark:text-white">{p.name}</p><p className="text-xs text-gray-500">{p.soldCount} sold</p></div>
                <p className="font-semibold text-sm text-gray-900 dark:text-white">₹{p.price?.toLocaleString()}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
export default SellerDashboard;
