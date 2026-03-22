/**
 * @file pages/Wishlist.js
 */
import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchWishlist, toggleWishlist } from '../store/slices/allSlices';
import { addToCart } from '../store/slices/cartSlice';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { StarRating } from '../components/product/ProductCard';

export const Wishlist = () => {
  const dispatch = useDispatch();
  const { items, loading } = useSelector(s => s.wishlist);
  useEffect(() => { dispatch(fetchWishlist()); }, [dispatch]);

  if (loading) return <div className="page-container flex justify-center py-20"><LoadingSpinner size="lg" /></div>;

  return (
    <div className="page-container animate-fade-in">
      <h1 className="section-title mb-6">My Wishlist ({items.length})</h1>
      {items.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-5xl mb-4">❤️</p>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Your wishlist is empty</h3>
          <Link to="/products" className="btn-primary inline-block mt-3">Discover Products</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {items.map(product => product && (
            <div key={product._id} className="card overflow-hidden group">
              <Link to={`/products/${product.slug || product._id}`} className="block aspect-square overflow-hidden bg-gray-100 dark:bg-slate-700 relative">
                <img src={product.images?.[0]?.url || 'https://via.placeholder.com/200'} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" onError={e => e.target.src='https://via.placeholder.com/200'} />
                <button onClick={e => { e.preventDefault(); dispatch(toggleWishlist(product._id)).then(() => dispatch(fetchWishlist())); }}
                  className="absolute top-2 right-2 w-7 h-7 bg-white dark:bg-slate-700 rounded-full flex items-center justify-center text-red-500 shadow-sm hover:scale-110 transition-transform">❤️</button>
              </Link>
              <div className="p-3 space-y-1.5">
                <p className="text-sm font-medium text-gray-900 dark:text-white line-clamp-2 leading-snug">{product.name}</p>
                <StarRating rating={product.ratings?.average || 0} size="sm" />
                <p className="font-bold text-gray-900 dark:text-white">₹{product.price?.toLocaleString()}</p>
                <button onClick={() => dispatch(addToCart({ productId: product._id, quantity: 1 }))}
                  disabled={product.stock === 0}
                  className="btn-primary w-full text-xs py-1.5 disabled:opacity-40">
                  {product.stock === 0 ? 'Out of Stock' : '🛒 Add to Cart'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
export default Wishlist;
