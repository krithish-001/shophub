/**
 * @file components/layout/AdminLayout.js
 */
import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser } from '../../store/slices/authSlice';

const SidebarLink = ({ to, icon, label, badge }) => {
  const location = useLocation();
  const active = location.pathname === to || location.pathname.startsWith(to + '/');
  return (
    <Link to={to} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${active ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700'}`}>
      <span className="text-base">{icon}</span>
      <span className="flex-1">{label}</span>
      {badge && <span className="bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full">{badge}</span>}
    </Link>
  );
};

export const AdminLayout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector(s => s.auth);
  const [collapsed, setCollapsed] = useState(false);

  const navItems = [
    { to: '/admin', icon: '📊', label: 'Dashboard' },
    { to: '/admin/users', icon: '👥', label: 'Users' },
    { to: '/admin/sellers', icon: '🏪', label: 'Sellers' },
    { to: '/admin/products', icon: '📦', label: 'Products' },
    { to: '/admin/orders', icon: '🛍️', label: 'Orders' },
    { to: '/admin/coupons', icon: '🎫', label: 'Coupons' },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-slate-900">
      {/* Sidebar */}
      <aside className={`${collapsed ? 'w-16' : 'w-60'} flex-shrink-0 bg-white dark:bg-slate-800 border-r border-gray-200 dark:border-slate-700 transition-all duration-300 flex flex-col`}>
        <div className="p-4 border-b border-gray-200 dark:border-slate-700 flex items-center justify-between">
          {!collapsed && <span className="font-bold text-gray-900 dark:text-white text-lg">Admin Panel</span>}
          <button onClick={() => setCollapsed(!collapsed)} className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors text-gray-500">
            {collapsed ? '→' : '←'}
          </button>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map(item => collapsed ? (
            <Link key={item.to} to={item.to} className="flex justify-center p-2.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors" title={item.label}>
              <span className="text-lg">{item.icon}</span>
            </Link>
          ) : <SidebarLink key={item.to} {...item} />)}
        </nav>
        <div className="p-3 border-t border-gray-200 dark:border-slate-700">
          {!collapsed && (
            <div className="flex items-center gap-2 mb-2 px-1">
              <img src={user?.avatar?.url || `https://ui-avatars.com/api/?name=${user?.name}&background=3b82f6&color=fff`} alt="" className="w-8 h-8 rounded-full" />
              <div className="min-w-0"><p className="text-xs font-semibold text-gray-900 dark:text-white truncate">{user?.name}</p><p className="text-xs text-gray-500 capitalize">{user?.role}</p></div>
            </div>
          )}
          <Link to="/" className={`flex items-center gap-2 px-3 py-2 text-sm text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors ${collapsed ? 'justify-center' : ''}`}>
            <span>🏠</span>{!collapsed && 'Back to Shop'}
          </Link>
        </div>
      </aside>
      <main className="flex-1 overflow-auto"><Outlet /></main>
    </div>
  );
};

export default AdminLayout;

/**
 * @file components/layout/SellerLayout.js
 */
export const SellerLayout = () => {
  const { user } = useSelector(s => s.auth);
  const navItems = [
    { to: '/seller', icon: '📊', label: 'Dashboard' },
    { to: '/seller/products', icon: '📦', label: 'My Products' },
    { to: '/seller/orders', icon: '🛍️', label: 'Orders' },
  ];
  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-slate-900">
      <aside className="w-60 flex-shrink-0 bg-white dark:bg-slate-800 border-r border-gray-200 dark:border-slate-700 flex flex-col">
        <div className="p-4 border-b border-gray-200 dark:border-slate-700">
          <span className="font-bold text-gray-900 dark:text-white text-lg">Seller Panel</span>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map(item => <SidebarLink key={item.to} {...item} />)}
        </nav>
        <div className="p-3 border-t border-gray-200 dark:border-slate-700">
          <Link to="/" className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 dark:text-slate-400 hover:text-gray-900 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors">
            <span>🏠</span> Back to Shop
          </Link>
        </div>
      </aside>
      <main className="flex-1 overflow-auto"><Outlet /></main>
    </div>
  );
};
