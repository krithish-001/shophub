/**
 * @file pages/Home.js
 * @description Homepage with hero banner, flash sale, categories, recommendations.
 */
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchFlashSale, fetchRecommendations } from '../store/slices/allSlices';
import { categoryAPI } from '../services/api';
import ProductCard from '../components/product/ProductCard';
import LoadingSpinner from '../components/common/LoadingSpinner';

// ─── Countdown Timer ──────────────────────────────────────────────────────────
const Countdown = ({ endTime }) => {
  const [timeLeft, setTimeLeft] = useState({ h: 0, m: 0, s: 0 });
  useEffect(() => {
    const update = () => {
      const diff = Math.max(0, new Date(endTime) - new Date());
      setTimeLeft({ h: Math.floor(diff / 3600000), m: Math.floor((diff % 3600000) / 60000), s: Math.floor((diff % 60000) / 1000) });
    };
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, [endTime]);
  return (
    <div className="flex gap-2">
      {[['h', timeLeft.h], ['m', timeLeft.m], ['s', timeLeft.s]].map(([unit, val]) => (
        <div key={unit} className="bg-white text-orange-600 rounded px-2 py-1 text-center min-w-[2.5rem]">
          <div className="text-lg font-bold leading-none">{String(val).padStart(2, '0')}</div>
          <div className="text-xs uppercase">{unit}</div>
        </div>
      ))}
    </div>
  );
};

// ─── Hero Banner ──────────────────────────────────────────────────────────────
const HeroBanner = () => {
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);
  const slides = [
    { title: 'New Year\nNew Deals', subtitle: 'Up to 70% off on Electronics', color: 'from-blue-600 to-purple-700', emoji: '📱', action: '/category/electronics' },
    { title: 'Fashion\nForward', subtitle: 'Trending styles at unbeatable prices', color: 'from-pink-500 to-rose-600', emoji: '👗', action: '/category/fashion' },
    { title: 'Home\nRefresh', subtitle: 'Transform your living space', color: 'from-teal-500 to-emerald-600', emoji: '🏠', action: '/category/home-kitchen' },
  ];
  useEffect(() => {
    const t = setInterval(() => setCurrentSlide(i => (i + 1) % slides.length), 5000);
    return () => clearInterval(t);
  }, []);
  const s = slides[currentSlide];
  return (
    <div className={`relative bg-gradient-to-r ${s.color} rounded-2xl overflow-hidden transition-all duration-700`}>
      <div className="px-8 py-12 sm:py-16 flex flex-col sm:flex-row items-center gap-8">
        <div className="flex-1 text-white">
          <p className="text-sm font-semibold uppercase tracking-widest opacity-80 mb-2">🔥 Limited Time Offer</p>
          <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight mb-3 whitespace-pre-line">{s.title}</h1>
          <p className="text-white/80 text-lg mb-6">{s.subtitle}</p>
          <div className="flex gap-3">
            <button onClick={() => navigate(s.action)} className="bg-white text-gray-900 font-bold px-6 py-3 rounded-xl hover:shadow-lg transition-all hover:-translate-y-0.5">
              Shop Now →
            </button>
            <button onClick={() => navigate('/products?sort=discount')} className="border-2 border-white text-white font-semibold px-6 py-3 rounded-xl hover:bg-white/10 transition-colors">
              View Deals
            </button>
          </div>
        </div>
        <div className="text-8xl sm:text-9xl animate-pulse select-none">{s.emoji}</div>
      </div>
      {/* Slide indicators */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
        {slides.map((_, i) => (
          <button key={i} onClick={() => setCurrentSlide(i)}
            className={`w-2 h-2 rounded-full transition-all ${i === currentSlide ? 'bg-white w-6' : 'bg-white/50'}`} />
        ))}
      </div>
    </div>
  );
};

// ─── Category Grid ────────────────────────────────────────────────────────────
const CategoryGrid = ({ categories }) => {
  const icons = { electronics: '📱', fashion: '👗', 'home-kitchen': '🏠', books: '📚', sports: '🏃', beauty: '💄', toys: '🧸', grocery: '🛒' };
  return (
    <section>
      <h2 className="section-title mb-5">Shop by Category</h2>
      <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-3">
        {categories.map(cat => (
          <Link key={cat._id} to={`/category/${cat.slug}`}
            className="flex flex-col items-center gap-2 p-3 rounded-xl bg-white dark:bg-slate-800 hover:shadow-md border border-gray-100 dark:border-slate-700 transition-all hover:-translate-y-1 group">
            <div className="text-3xl group-hover:scale-110 transition-transform">{icons[cat.slug] || '🛍️'}</div>
            <span className="text-xs font-medium text-gray-700 dark:text-slate-300 text-center leading-tight">{cat.name}</span>
          </Link>
        ))}
      </div>
    </section>
  );
};

// ─── Flash Sale Section ───────────────────────────────────────────────────────
const FlashSaleSection = ({ products }) => {
  if (!products.length) return null;
  const endTime = products[0]?.flashSaleEnd;
  return (
    <section className="bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl p-6 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="text-white">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-2xl">⚡</span>
            <h2 className="text-2xl font-extrabold">Flash Sale</h2>
          </div>
          <p className="text-white/80 text-sm">Hurry! Deals end soon</p>
        </div>
        {endTime && <Countdown endTime={endTime} />}
        <Link to="/products?isFlashSale=true" className="text-white border-2 border-white/60 hover:bg-white/10 px-4 py-2 rounded-lg text-sm font-semibold transition-colors">
          View All →
        </Link>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {products.slice(0, 5).map(p => (
          <Link key={p._id} to={`/products/${p.slug || p._id}`}
            className="bg-white dark:bg-slate-800 rounded-xl p-3 group hover:shadow-lg transition-all">
            <div className="aspect-square rounded-lg overflow-hidden bg-gray-100 mb-2">
              <img src={p.images?.[0]?.url} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" onError={e => e.target.src='https://via.placeholder.com/200'} loading="lazy" />
            </div>
            <p className="text-xs font-medium text-gray-900 dark:text-white line-clamp-1 mb-1">{p.name}</p>
            <div className="flex items-center gap-1">
              <span className="text-sm font-bold text-orange-500">₹{p.flashSalePrice?.toLocaleString()}</span>
              <span className="text-xs text-gray-400 line-through">₹{p.price?.toLocaleString()}</span>
            </div>
            <div className="text-xs text-green-600 font-semibold mt-1">
              {Math.round((1 - p.flashSalePrice / p.price) * 100)}% OFF
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

// ─── Home Page ────────────────────────────────────────────────────────────────
const Home = () => {
  const dispatch = useDispatch();
  const { flashSale, recommendations } = useSelector(s => s.products);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      try {
        const [catRes] = await Promise.all([
          categoryAPI.getAll(),
          dispatch(fetchFlashSale()),
          dispatch(fetchRecommendations()),
        ]);
        setCategories(catRes.data.categories || []);
      } finally { setLoading(false); }
    };
    init();
  }, [dispatch]);

  if (loading) return (
    <div className="page-container flex justify-center py-20">
      <LoadingSpinner size="lg" />
    </div>
  );

  return (
    <div className="page-container space-y-10 animate-fade-in">
      {/* Hero */}
      <HeroBanner />

      {/* Categories */}
      {categories.length > 0 && <CategoryGrid categories={categories} />}

      {/* Flash Sale */}
      <FlashSaleSection products={flashSale} />

      {/* Value propositions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon: '🚚', title: 'Free Delivery', desc: 'On orders above ₹499' },
          { icon: '🔒', title: 'Secure Payment', desc: 'Multiple payment options' },
          { icon: '↩️', title: 'Easy Returns', desc: '7-day return policy' },
          { icon: '💬', title: '24/7 Support', desc: 'Always here to help' },
        ].map(item => (
          <div key={item.title} className="card p-4 text-center">
            <div className="text-3xl mb-2">{item.icon}</div>
            <p className="font-semibold text-sm text-gray-900 dark:text-white">{item.title}</p>
            <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">{item.desc}</p>
          </div>
        ))}
      </div>

      {/* Recommended Products */}
      {recommendations.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 className="section-title">Recommended For You</h2>
            <Link to="/products?sort=popularity" className="text-sm text-blue-600 hover:text-blue-700 font-medium">View All →</Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {recommendations.slice(0, 12).map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        </section>
      )}

      {/* Promo banners */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[
          { color: 'from-blue-600 to-indigo-700', title: 'Electronics Sale', sub: 'Up to 50% off on top brands', emoji: '💻', link: '/category/electronics' },
          { color: 'from-pink-500 to-purple-600', title: 'Beauty Essentials', sub: 'Shop the hottest beauty trends', emoji: '💄', link: '/category/beauty' },
        ].map(b => (
          <Link key={b.title} to={b.link} className={`bg-gradient-to-r ${b.color} rounded-2xl p-6 flex items-center justify-between hover:shadow-lg transition-all hover:-translate-y-1`}>
            <div className="text-white">
              <p className="text-sm font-medium opacity-80 mb-1">Limited Offer</p>
              <h3 className="text-xl font-bold mb-1">{b.title}</h3>
              <p className="text-white/80 text-sm">{b.sub}</p>
              <span className="inline-block mt-3 bg-white text-gray-900 text-xs font-semibold px-3 py-1.5 rounded-lg">Shop Now</span>
            </div>
            <span className="text-6xl">{b.emoji}</span>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Home;
