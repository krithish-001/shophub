/**
 * @file App.js
 * @description Root component with routing, auth initialization, and providers.
 */
import React, { useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { fetchCurrentUser } from './store/slices/authSlice';
import { setDarkMode } from './store/slices/allSlices';
import { fetchCart } from './store/slices/cartSlice';
import SocketProvider from './providers/SocketProvider';
import Layout from './components/layout/Layout';
import AdminLayout from './components/layout/AdminLayout';
import SellerLayout from './components/layout/SellerLayout';
import LoadingSpinner from './components/common/LoadingSpinner';

// Lazy-loaded pages for code splitting
const Home          = lazy(() => import('./pages/Home'));
const ProductList   = lazy(() => import('./pages/ProductList'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const Cart          = lazy(() => import('./pages/Cart'));
const Checkout      = lazy(() => import('./pages/Checkout'));
const OrderSuccess  = lazy(() => import('./pages/OrderSuccess'));
const Orders        = lazy(() => import('./pages/Orders'));
const OrderDetail   = lazy(() => import('./pages/OrderDetail'));
const Wishlist      = lazy(() => import('./pages/Wishlist'));
const Profile       = lazy(() => import('./pages/Profile'));
const Login         = lazy(() => import('./pages/auth/Login'));
const Register      = lazy(() => import('./pages/auth/Register'));
const ForgotPassword  = lazy(() => import('./pages/auth/ForgotPassword'));
const ResetPassword   = lazy(() => import('./pages/auth/ResetPassword'));
const VerifyEmail     = lazy(() => import('./pages/auth/VerifyEmail'));
const NotFound        = lazy(() => import('./pages/NotFound'));

// Admin pages
const AdminDashboard  = lazy(() => import('./pages/admin/Dashboard'));
const AdminUsers      = lazy(() => import('./pages/admin/Users'));
const AdminProducts   = lazy(() => import('./pages/admin/Products'));
const AdminOrders     = lazy(() => import('./pages/admin/Orders'));
const AdminSellers    = lazy(() => import('./pages/admin/Sellers'));
const AdminCoupons    = lazy(() => import('./pages/admin/Coupons'));

// Seller pages
const SellerDashboard = lazy(() => import('./pages/seller/Dashboard'));
const SellerProducts  = lazy(() => import('./pages/seller/Products'));
const SellerOrders    = lazy(() => import('./pages/seller/Orders'));
const AddProduct      = lazy(() => import('./pages/seller/AddProduct'));

// ─── Protected Route Wrappers ─────────────────────────────────────────────────
const ProtectedRoute = ({ children, roles }) => {
  const { user, token, initialized } = useSelector(s => s.auth);
  if (!initialized) return <LoadingSpinner fullscreen />;
  if (!token || !user) return <Navigate to={`/login?redirect=${window.location.pathname}`} replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
};

const GuestRoute = ({ children }) => {
  const { user } = useSelector(s => s.auth);
  return user ? <Navigate to="/" replace /> : children;
};

function App() {
  const dispatch = useDispatch();
  const { token } = useSelector(s => s.auth);
  const { darkMode } = useSelector(s => s.ui);

  useEffect(() => {
    // Apply dark mode on mount
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    // Initialize auth state
    if (token) {
      dispatch(fetchCurrentUser());
      dispatch(fetchCart());
    } else {
      // Mark as initialized even without token
      dispatch({ type: 'auth/getMe/rejected' });
    }
  }, [dispatch, token]);

  return (
    <Router>
      <SocketProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: { borderRadius: '10px', fontFamily: 'Inter, sans-serif', fontSize: '14px' },
            success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
        <Suspense fallback={<LoadingSpinner fullscreen />}>
          <Routes>
            {/* ── Auth Routes ── */}
            <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
            <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
            <Route path="/forgot-password" element={<GuestRoute><ForgotPassword /></GuestRoute>} />
            <Route path="/reset-password/:token" element={<GuestRoute><ResetPassword /></GuestRoute>} />
            <Route path="/verify-email/:token" element={<VerifyEmail />} />

            {/* ── Admin Routes ── */}
            <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminLayout /></ProtectedRoute>}>
              <Route index element={<AdminDashboard />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="products" element={<AdminProducts />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="sellers" element={<AdminSellers />} />
              <Route path="coupons" element={<AdminCoupons />} />
            </Route>

            {/* ── Seller Routes ── */}
            <Route path="/seller" element={<ProtectedRoute roles={['seller', 'admin']}><SellerLayout /></ProtectedRoute>}>
              <Route index element={<SellerDashboard />} />
              <Route path="products" element={<SellerProducts />} />
              <Route path="products/add" element={<AddProduct />} />
              <Route path="products/edit/:id" element={<AddProduct />} />
              <Route path="orders" element={<SellerOrders />} />
            </Route>

            {/* ── Main App Routes ── */}
            <Route element={<Layout />}>
              <Route path="/" element={<Home />} />
              <Route path="/products" element={<ProductList />} />
              <Route path="/products/:id" element={<ProductDetail />} />
              <Route path="/category/:slug" element={<ProductList />} />
              <Route path="/search" element={<ProductList />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
              <Route path="/order-success/:orderId" element={<ProtectedRoute><OrderSuccess /></ProtectedRoute>} />
              <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
              <Route path="/orders/:id" element={<ProtectedRoute><OrderDetail /></ProtectedRoute>} />
              <Route path="/wishlist" element={<ProtectedRoute><Wishlist /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </Suspense>
      </SocketProvider>
    </Router>
  );
}

export default App;
