/**
 * @file pages/Cart.js
 */
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCart, updateCartItem, removeFromCart, applyCoupon, clearCoupon, selectCartTotal, selectCartCount } from '../store/slices/cartSlice';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const CartItem = ({ item, onUpdate, onRemove }) => {
  const product = item.product;
  if (!product || !product._id) return null;
  return (
    <div className="card p-4 flex gap-4">
      <Link to={`/products/${product.slug || product._id}`} className="w-24 h-24 rounded-lg overflow-hidden bg-gray-100 dark:bg-slate-700 flex-shrink-0">
        <img src={product.images?.[0]?.url || 'https://via.placeholder.com/100'} alt={product.name} className="w-full h-full object-cover hover:scale-105 transition-transform" onError={e => e.target.src='https://via.placeholder.com/100'} />
      </Link>
      <div className="flex-1 min-w-0">
        <Link to={`/products/${product.slug || product._id}`} className="font-medium text-gray-900 dark:text-white text-sm line-clamp-2 hover:text-blue-600 transition-colors">{product.name}</Link>
        {item.variant && <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">{item.variant.name}: {item.variant.value}</p>}
        <div className="flex items-center gap-2 mt-1">
          <span className="font-bold text-gray-900 dark:text-white">₹{item.price?.toLocaleString()}</span>
          {product.comparePrice > item.price && <span className="text-xs text-gray-400 line-through">₹{product.comparePrice?.toLocaleString()}</span>}
        </div>
        {product.stock <= 5 && product.stock > 0 && <p className="text-xs text-orange-500 mt-1">Only {product.stock} left!</p>}
        {product.stock === 0 && <p className="text-xs text-red-500 mt-1">Out of stock</p>}
      </div>
      <div className="flex flex-col items-end gap-3">
        <div className="flex items-center border border-gray-200 dark:border-slate-600 rounded-lg overflow-hidden">
          <button onClick={() => item.quantity > 1 ? onUpdate(item._id, item.quantity - 1) : onRemove(item._id)} className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-600 dark:text-slate-400 transition-colors">−</button>
          <span className="w-8 text-center text-sm font-semibold text-gray-900 dark:text-white">{item.quantity}</span>
          <button onClick={() => onUpdate(item._id, item.quantity + 1)} disabled={item.quantity >= product.stock} className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-600 dark:text-slate-400 transition-colors disabled:opacity-30">+</button>
        </div>
        <p className="font-bold text-gray-900 dark:text-white text-sm">₹{(item.price * item.quantity)?.toLocaleString()}</p>
        <button onClick={() => onRemove(item._id)} className="text-xs text-red-500 hover:text-red-700 hover:underline transition-colors">Remove</button>
      </div>
    </div>
  );
};

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, coupon, loading } = useSelector(s => s.cart);
  const { user } = useSelector(s => s.auth);
  const cartTotal = useSelector(selectCartTotal);
  const cartCount = useSelector(selectCartCount);
  const [couponCode, setCouponCode] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  useEffect(() => { if (user) dispatch(fetchCart()); }, [dispatch, user]);

  const handleUpdate = (itemId, qty) => dispatch(updateCartItem({ itemId, quantity: qty }));
  const handleRemove = (itemId) => dispatch(removeFromCart(itemId));

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setApplyingCoupon(true);
    await dispatch(applyCoupon(couponCode.trim()));
    setApplyingCoupon(false);
  };

  const shipping = cartTotal >= 499 ? 0 : 49;
  const tax = Math.round(cartTotal * 0.18);
  const couponDiscount = coupon?.discount || 0;
  const total = cartTotal + shipping + tax - couponDiscount;

  if (!user) return (
    <div className="page-container text-center py-20">
      <p className="text-5xl mb-4">🛒</p>
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">Please login to view your cart</h2>
      <Link to="/login?redirect=/cart" className="btn-primary inline-block">Login</Link>
    </div>
  );

  if (loading && items.length === 0) return <div className="page-container flex justify-center py-20"><LoadingSpinner size="lg" /></div>;

  if (items.length === 0) return (
    <div className="page-container text-center py-20 animate-fade-in">
      <p className="text-6xl mb-5">🛒</p>
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">Your cart is empty</h2>
      <p className="text-gray-500 dark:text-slate-400 mb-6">Looks like you haven't added anything yet.</p>
      <Link to="/products" className="btn-primary inline-block">Start Shopping</Link>
    </div>
  );

  return (
    <div className="page-container animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">My Cart ({cartCount} {cartCount === 1 ? 'item' : 'items'})</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Items */}
        <div className="lg:col-span-2 space-y-3">
          {items.map(item => <CartItem key={item._id} item={item} onUpdate={handleUpdate} onRemove={handleRemove} />)}
          <div className="flex justify-between pt-2">
            <Link to="/products" className="text-sm text-blue-600 hover:underline">← Continue Shopping</Link>
          </div>
        </div>

        {/* Summary */}
        <div className="space-y-4">
          {/* Coupon */}
          <div className="card p-4">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Apply Coupon</h3>
            {coupon ? (
              <div className="flex items-center justify-between bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 rounded-lg px-3 py-2">
                <div>
                  <p className="text-sm font-semibold text-green-700 dark:text-green-400">{coupon.code}</p>
                  <p className="text-xs text-green-600">Saving ₹{coupon.discount?.toLocaleString()}</p>
                </div>
                <button onClick={() => dispatch(clearCoupon())} className="text-xs text-red-500 hover:underline">Remove</button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input value={couponCode} onChange={e => setCouponCode(e.target.value.toUpperCase())}
                  onKeyDown={e => e.key === 'Enter' && handleApplyCoupon()}
                  placeholder="Enter code" className="input-field text-sm py-2 flex-1" />
                <button onClick={handleApplyCoupon} disabled={applyingCoupon || !couponCode.trim()}
                  className="btn-primary text-sm py-2 px-4 disabled:opacity-40">
                  {applyingCoupon ? '...' : 'Apply'}
                </button>
              </div>
            )}
            <p className="text-xs text-gray-400 dark:text-slate-500 mt-2">Try: WELCOME10, FLAT200, FREESHIP</p>
          </div>

          {/* Price breakdown */}
          <div className="card p-4 space-y-3">
            <h3 className="font-semibold text-gray-900 dark:text-white">Order Summary</h3>
            <div className="space-y-2 text-sm">
              {[
                ['Subtotal', `₹${cartTotal.toLocaleString()}`],
                ['Shipping', shipping === 0 ? <span className="text-green-600">FREE</span> : `₹${shipping}`],
                ['Tax (18% GST)', `₹${tax.toLocaleString()}`],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between text-gray-600 dark:text-slate-400">
                  <span>{label}</span><span>{value}</span>
                </div>
              ))}
              {couponDiscount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Coupon Discount</span><span>-₹{couponDiscount.toLocaleString()}</span>
                </div>
              )}
              <div className="border-t border-gray-100 dark:border-slate-700 pt-2 flex justify-between font-bold text-gray-900 dark:text-white text-base">
                <span>Total</span><span>₹{total.toLocaleString()}</span>
              </div>
            </div>
            {shipping === 0 && <p className="text-xs text-green-600 bg-green-50 dark:bg-green-900/20 px-3 py-1.5 rounded-lg">🎉 You qualify for free shipping!</p>}
            {shipping > 0 && <p className="text-xs text-blue-600">Add ₹{(499 - cartTotal).toLocaleString()} more for free shipping</p>}
            <button onClick={() => navigate('/checkout')} className="btn-primary w-full py-3 text-base mt-2">
              Proceed to Checkout →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
