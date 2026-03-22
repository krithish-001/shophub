/**
 * @file pages/ProductDetail.js
 */
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProduct } from '../store/slices/allSlices';
import { addToCart } from '../store/slices/cartSlice';
import { toggleWishlist } from '../store/slices/allSlices';
import { reviewAPI, productAPI } from '../services/api';
import { StarRating } from '../components/product/ProductCard';
import ProductCard from '../components/product/ProductCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const ReviewForm = ({ productId, onSubmit }) => {
  const { user } = useSelector(s => s.auth);
  const [form, setForm] = useState({ rating: 5, title: '', comment: '' });
  const [submitting, setSubmitting] = useState(false);
  if (!user) return null;
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await reviewAPI.create({ productId, ...form });
      toast.success('Review submitted!');
      onSubmit();
      setForm({ rating: 5, title: '', comment: '' });
    } catch (err) {
      toast.error(err.message);
    } finally { setSubmitting(false); }
  };
  return (
    <form onSubmit={handleSubmit} className="card p-5 space-y-4">
      <h3 className="font-semibold text-gray-900 dark:text-white">Write a Review</h3>
      <div>
        <label className="block text-sm text-gray-600 dark:text-slate-400 mb-2">Rating</label>
        <div className="flex gap-1">
          {[1,2,3,4,5].map(s => (
            <button type="button" key={s} onClick={() => setForm(f => ({ ...f, rating: s }))}
              className={`text-2xl transition-transform hover:scale-110 ${s <= form.rating ? 'text-yellow-400' : 'text-gray-300'}`}>★</button>
          ))}
        </div>
      </div>
      <input className="input-field" placeholder="Review title (optional)" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
      <textarea className="input-field resize-none" rows={4} placeholder="Share your experience with this product..." value={form.comment} onChange={e => setForm(f => ({ ...f, comment: e.target.value }))} required />
      <button type="submit" disabled={submitting} className="btn-primary">{submitting ? 'Submitting...' : 'Submit Review'}</button>
    </form>
  );
};

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { currentProduct: product, loading } = useSelector(s => s.products);
  const { items: wishlistItems } = useSelector(s => s.wishlist);
  const { user } = useSelector(s => s.auth);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQty] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [activeTab, setActiveTab] = useState('description');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    dispatch(fetchProduct(id));
    window.scrollTo(0, 0);
  }, [id, dispatch]);

  useEffect(() => {
    if (product?._id) {
      reviewAPI.getProductReviews(product._id).then(r => setReviews(r.data.reviews || []));
      productAPI.getRelated(product._id).then(r => setRelated(r.data.products || []));
    }
  }, [product?._id]);

  const inWishlist = wishlistItems?.some(i => i._id === product?._id);

  const handleAddToCart = async (buyNow = false) => {
    if (!user) { toast.error('Please login to add to cart'); return; }
    setAdding(true);
    await dispatch(addToCart({ productId: product._id, quantity, variant: selectedVariant }));
    setAdding(false);
    if (buyNow) navigate('/cart');
  };

  if (loading || !product) return <div className="page-container flex justify-center py-20"><LoadingSpinner size="lg" /></div>;

  const images = product.images || [];
  const hasDiscount = product.comparePrice > product.price;

  return (
    <div className="page-container animate-fade-in">
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-500 dark:text-slate-400 mb-6 flex items-center gap-2">
        <a href="/" className="hover:text-blue-600">Home</a> /
        {product.category && <><a href={`/category/${product.category.slug}`} className="hover:text-blue-600">{product.category.name}</a> /</>}
        <span className="text-gray-900 dark:text-white truncate max-w-xs">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-12">
        {/* Images */}
        <div className="space-y-3">
          <div className="aspect-square rounded-2xl overflow-hidden bg-gray-100 dark:bg-slate-800">
            <img src={images[selectedImage]?.url || 'https://via.placeholder.com/600'} alt={product.name}
              className="w-full h-full object-contain p-4 transition-all duration-300" />
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button key={i} onClick={() => setSelectedImage(i)}
                  className={`w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 border-2 transition-all ${i === selectedImage ? 'border-blue-600 ring-1 ring-blue-600' : 'border-gray-200 dark:border-slate-600 hover:border-gray-400'}`}>
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="space-y-5">
          {product.brand && <p className="text-sm font-semibold text-blue-600 uppercase tracking-wide">{product.brand}</p>}
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white leading-tight">{product.name}</h1>

          {/* Rating */}
          <div className="flex items-center gap-3">
            <StarRating rating={product.ratings?.average || 0} size="md" />
            <span className="text-sm text-gray-600 dark:text-slate-400">
              {product.ratings?.average?.toFixed(1)} ({product.ratings?.count?.toLocaleString()} reviews)
            </span>
          </div>

          {/* Price */}
          <div className="flex items-end gap-3">
            <span className="text-3xl font-extrabold text-gray-900 dark:text-white">₹{product.price?.toLocaleString()}</span>
            {hasDiscount && <>
              <span className="text-lg text-gray-400 line-through">₹{product.comparePrice?.toLocaleString()}</span>
              <span className="badge bg-green-100 text-green-700 text-base px-2 py-1">{product.discountPercent}% OFF</span>
            </>}
          </div>
          {hasDiscount && <p className="text-green-600 text-sm font-medium">You save ₹{(product.comparePrice - product.price).toLocaleString()}</p>}

          {/* Short description */}
          {product.shortDescription && <p className="text-gray-600 dark:text-slate-400 text-sm leading-relaxed">{product.shortDescription}</p>}

          {/* Variants */}
          {product.hasVariants && product.variants?.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">Select {product.variants[0].name}:</p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v, i) => (
                  <button key={i} onClick={() => setSelectedVariant(v)}
                    disabled={v.stock === 0}
                    className={`px-3 py-1.5 border-2 rounded-lg text-sm font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed ${selectedVariant?.value === v.value ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20 text-blue-600' : 'border-gray-200 dark:border-slate-600 hover:border-gray-400 text-gray-700 dark:text-slate-300'}`}>
                    {v.value} {v.stock === 0 && '(OOS)'}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Stock status */}
          <div className="flex items-center gap-2">
            {product.stock > 0 ? (
              <><span className="w-2 h-2 rounded-full bg-green-500" /><span className="text-sm text-green-600 font-medium">In Stock{product.stock <= 10 ? ` (Only ${product.stock} left)` : ''}</span></>
            ) : (
              <><span className="w-2 h-2 rounded-full bg-red-500" /><span className="text-sm text-red-600 font-medium">Out of Stock</span></>
            )}
          </div>

          {/* Quantity */}
          {product.stock > 0 && (
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-gray-700 dark:text-slate-300">Quantity:</span>
              <div className="flex items-center border border-gray-200 dark:border-slate-600 rounded-lg overflow-hidden">
                <button onClick={() => setQty(q => Math.max(1, q - 1))} className="w-9 h-9 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors text-gray-600 dark:text-slate-400">−</button>
                <span className="w-10 text-center text-sm font-semibold text-gray-900 dark:text-white">{quantity}</span>
                <button onClick={() => setQty(q => Math.min(product.stock, q + 1))} className="w-9 h-9 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors text-gray-600 dark:text-slate-400">+</button>
              </div>
            </div>
          )}

          {/* CTAs */}
          <div className="flex gap-3">
            <button onClick={() => handleAddToCart(false)} disabled={adding || product.stock === 0}
              className="flex-1 btn-outline py-3 flex items-center justify-center gap-2">
              🛒 {adding ? 'Adding...' : 'Add to Cart'}
            </button>
            <button onClick={() => handleAddToCart(true)} disabled={product.stock === 0}
              className="flex-1 btn-primary py-3 flex items-center justify-center gap-2">
              ⚡ Buy Now
            </button>
            <button onClick={() => { if (!user) { toast.error('Please login'); return; } dispatch(toggleWishlist(product._id)); }}
              className={`w-12 h-12 border-2 rounded-lg flex items-center justify-center transition-colors ${inWishlist ? 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-500' : 'border-gray-200 dark:border-slate-600 hover:border-red-400 text-gray-400 hover:text-red-400'}`}>
              ♥
            </button>
          </div>

          {/* Attributes */}
          {product.attributes?.length > 0 && (
            <div className="border border-gray-100 dark:border-slate-700 rounded-xl overflow-hidden">
              {product.attributes.map((attr, i) => (
                <div key={i} className={`flex text-sm ${i % 2 === 0 ? 'bg-gray-50 dark:bg-slate-700/30' : ''}`}>
                  <span className="w-40 flex-shrink-0 px-4 py-2.5 font-medium text-gray-600 dark:text-slate-400">{attr.key}</span>
                  <span className="px-4 py-2.5 text-gray-900 dark:text-white">{attr.value}</span>
                </div>
              ))}
            </div>
          )}

          {/* Delivery info */}
          <div className="bg-gray-50 dark:bg-slate-800 rounded-xl p-4 space-y-2 text-sm text-gray-600 dark:text-slate-400">
            <div className="flex items-center gap-2"><span>🚚</span> {product.freeShipping ? 'Free delivery' : `Delivery from ₹${product.shippingCost || 49}`}</div>
            <div className="flex items-center gap-2"><span>↩️</span> 7-day easy returns</div>
            <div className="flex items-center gap-2"><span>🔒</span> Secure & safe payments</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-8">
        <div className="flex border-b border-gray-200 dark:border-slate-700 gap-6">
          {[['description', 'Description'], ['reviews', `Reviews (${reviews.length})`]].map(([tab, label]) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`pb-3 text-sm font-semibold transition-colors border-b-2 -mb-px ${activeTab === tab ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white'}`}>
              {label}
            </button>
          ))}
        </div>
        <div className="pt-6">
          {activeTab === 'description' ? (
            <div className="prose dark:prose-invert max-w-none text-sm text-gray-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
              {product.description}
            </div>
          ) : (
            <div className="space-y-6">
              <ReviewForm productId={product._id} onSubmit={() => reviewAPI.getProductReviews(product._id).then(r => setReviews(r.data.reviews || []))} />
              {reviews.length === 0 ? (
                <p className="text-gray-500 dark:text-slate-400 text-sm">No reviews yet. Be the first to review!</p>
              ) : reviews.map(r => (
                <div key={r._id} className="card p-4 space-y-2">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <img src={r.user?.avatar?.url || `https://ui-avatars.com/api/?name=${r.user?.name}&background=3b82f6&color=fff`} alt="" className="w-9 h-9 rounded-full" />
                      <div>
                        <p className="font-semibold text-sm text-gray-900 dark:text-white">{r.user?.name}</p>
                        <StarRating rating={r.rating} size="sm" />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {r.isVerifiedPurchase && <span className="badge bg-green-100 text-green-700 text-xs">✓ Verified</span>}
                      <span className="text-xs text-gray-400">{new Date(r.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  {r.title && <p className="font-medium text-sm text-gray-900 dark:text-white">{r.title}</p>}
                  <p className="text-sm text-gray-600 dark:text-slate-400 leading-relaxed">{r.comment}</p>
                  <p className="text-xs text-gray-400">{r.helpfulVotes} people found this helpful</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section>
          <h2 className="section-title mb-5">You May Also Like</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {related.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetail;
