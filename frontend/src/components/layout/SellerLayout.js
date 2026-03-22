/**
 * @file components/layout/SellerLayout.js
 */
import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';

const SidebarLink = ({ to, icon, label }) => {
  const location = useLocation();
  const active = location.pathname === to || location.pathname.startsWith(to + '/');
  return (
    <Link to={to} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${active ? 'bg-blue-600 text-white' : 'text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700'}`}>
      <span>{icon}</span><span>{label}</span>
    </Link>
  );
};

const SellerLayout = () => {
  const { user } = useSelector(s => s.auth);
  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-slate-900">
      <aside className="w-60 flex-shrink-0 bg-white dark:bg-slate-800 border-r border-gray-200 dark:border-slate-700 flex flex-col">
        <div className="p-4 border-b border-gray-200 dark:border-slate-700">
          <p className="font-bold text-gray-900 dark:text-white">Seller Panel</p>
          <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">{user?.name}</p>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          <SidebarLink to="/seller" icon="📊" label="Dashboard" />
          <SidebarLink to="/seller/products" icon="📦" label="My Products" />
          <SidebarLink to="/seller/products/add" icon="➕" label="Add Product" />
          <SidebarLink to="/seller/orders" icon="🛍️" label="Orders" />
        </nav>
        <div className="p-3 border-t border-gray-200 dark:border-slate-700">
          <Link to="/" className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors">
            <span>🏠</span> Back to Shop
          </Link>
        </div>
      </aside>
      <main className="flex-1 overflow-auto"><Outlet /></main>
    </div>
  );
};

export default SellerLayout;
