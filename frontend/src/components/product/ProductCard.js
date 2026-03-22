/**
 * @file components/product/ProductCard.js
 */
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../../store/slices/cartSlice';
import { toggleWishlist } from '../../store/slices/allSlices';
import toast from 'react-hot-toast';

const StarRating = ({ rating, size = 'sm' }) => {
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    stars.push(
      <svg key={i} className={`${size === 'sm' ? 'w-3.5 h-3.5' : 'w-5 h-5'} ${i <= Math.round(rating) ? 'text-yellow-400 fill-current' : 'text-gray-300 fill-current'}`} viewBox="0 0 20 20">
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
      </svg>
    );
  }
  return <div className="flex items-center gap-0.5">{stars}</div>;
};

export { StarRating };

const ProductCard = ({ product, layout = 'grid' }) => {
  const dispatch = useDispatch();
  const { user } = useSelector(s => s.auth);
  const { items: wishlistItems } = useSelector(s => s.wishlist);
  const [adding, setAdding] = useState(false);

  const inWishlist = wishlistItems?.some(i => i._id === product._id);
  const image = product.images?.[0]?.url || 'https://via.placeholder.com/400x400?text=No+Image';
  const hasDiscount = product.comparePrice && product.comparePrice > product.price;
  const isFlashSale = product.isFlashSale && product.flashSaleEnd && new Date(product.flashSaleEnd) > new Date();

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) { toast.error('Please login to add to cart'); return; }
    setAdding(true);
    await dispatch(addToCart({ productId: product._id, quantity: 1 }));
    setAdding(false);
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) { toast.error('Please login to add to wishlist'); return; }
    dispatch(toggleWishlist(product._id));
  };

  if (layout === 'list') {
    return (
      <Link to={`/products/${product.slug || product._id}`} className="card flex gap-4 p-4 hover:shadow-md transition-shadow group">
        <div className="w-28 h-28 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
          <img src={image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" onError={e => e.target.src='https://via.placeholder.com/200'} />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-gray-900 dark:text-white text-sm line-clamp-2">{product.name}</h3>
          <div className="flex items-center gap-2 mt-1">
            <StarRating rating={product.ratings?.average || 0} />
            <span className="text-xs text-gray-500">({product.ratings?.count?.toLocaleString() || 0})</span>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-lg font-bold text-gray-900 dark:text-white">₹{product.price?.toLocaleString()}</span>
            {hasDiscount && <span className="text-sm text-gray-400 line-through">₹{product.comparePrice?.toLocaleString()}</span>}
            {hasDiscount && <span className="text-xs font-semibold text-green-600 bg-green-50 px-1.5 py-0.5 rounded">{product.discountPercent}% off</span>}
          </div>
        </div>
        <button onClick={handleAddToCart} disabled={adding || product.stock === 0}
          className="self-center btn-primary text-xs py-2 px-3 flex-shrink-0">
          {product.stock === 0 ? 'Out of Stock' : adding ? '...' : 'Add to Cart'}
        </button>
      </Link>
    );
  }

  return (
    <Link to={`/products/${product.slug || product._id}`} className="product-card flex flex-col">
      {/* Image */}
      <div className="relative aspect-square bg-gray-100 dark:bg-slate-700 overflow-hidden">
        <img src={image} alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={e => e.target.src = 'https://via.placeholder.com/400x400?text=No+Image'}
          loading="lazy"
        />
        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {isFlashSale && <span className="badge bg-orange-500 text-white text-xs">⚡ Flash Sale</span>}
          {hasDiscount && !isFlashSale && <span className="badge bg-green-500 text-white">{product.discountPercent}% OFF</span>}
          {product.stock === 0 && <span className="badge bg-gray-500 text-white">Out of Stock</span>}
          {product.isFeatured && <span className="badge bg-blue-500 text-white">⭐ Featured</span>}
        </div>
        {/* Wishlist button */}
        <button onClick={handleWishlist}
          className="absolute top-2 right-2 w-8 h-8 bg-white dark:bg-slate-700 rounded-full flex items-center justify-center shadow-sm opacity-0 group-hover:opacity-100 transition-all hover:scale-110">
          <svg className={`w-4 h-4 ${inWishlist ? 'text-red-500 fill-current' : 'text-gray-400'}`} viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
          </svg>
        </button>
        {/* Add to cart overlay */}
        <div className="absolute bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
          <button onClick={handleAddToCart} disabled={adding || product.stock === 0}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white text-sm font-semibold py-2.5 transition-colors">
            {product.stock === 0 ? 'Out of Stock' : adding ? 'Adding...' : '🛒 Add to Cart'}
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="p-3 flex flex-col gap-1.5 flex-1">
        {product.brand && <p className="text-xs text-gray-500 dark:text-slate-400 font-medium uppercase tracking-wide">{product.brand}</p>}
        <h3 className="text-sm font-medium text-gray-900 dark:text-white line-clamp-2 leading-snug">{product.name}</h3>
        <div className="flex items-center gap-1.5">
          <StarRating rating={product.ratings?.average || 0} />
          <span className="text-xs text-gray-500 dark:text-slate-400">({product.ratings?.count?.toLocaleString() || 0})</span>
        </div>
        <div className="flex items-center gap-2 mt-auto pt-1">
          <span className="text-base font-bold text-gray-900 dark:text-white">
            ₹{(isFlashSale ? product.flashSalePrice : product.price)?.toLocaleString()}
          </span>
          {hasDiscount && (
            <>
              <span className="text-xs text-gray-400 dark:text-slate-500 line-through">₹{product.comparePrice?.toLocaleString()}</span>
            </>
          )}
        </div>
        {product.freeShipping && <span className="text-xs text-green-600 font-medium">✓ Free Delivery</span>}
      </div>
    </Link>
  );
};

export default ProductCard;
