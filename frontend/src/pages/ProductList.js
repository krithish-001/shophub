/**
 * @file pages/ProductList.js
 * @description Product listing with search, filters, sorting, infinite scroll.
 */
import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams, useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts } from '../store/slices/allSlices';
import ProductCard from '../components/product/ProductCard';
import LoadingSpinner from '../components/common/LoadingSpinner';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'popularity', label: 'Popularity' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Customer Rating' },
  { value: 'discount', label: 'Discount' },
];

const PRICE_RANGES = [
  { label: 'Under ₹500', min: 0, max: 500 },
  { label: '₹500 – ₹1,000', min: 500, max: 1000 },
  { label: '₹1,000 – ₹5,000', min: 1000, max: 5000 },
  { label: '₹5,000 – ₹20,000', min: 5000, max: 20000 },
  { label: 'Over ₹20,000', min: 20000, max: '' },
];

const FilterPanel = ({ filters, onChange }) => {
  const [priceRange, setPriceRange] = useState({ min: filters.minPrice || '', max: filters.maxPrice || '' });

  const handlePriceRange = (range) => {
    const newFilters = { ...filters, minPrice: range.min, maxPrice: range.max };
    onChange(newFilters);
  };

  const handleRating = (rating) => onChange({ ...filters, rating: filters.rating == rating ? '' : rating });
  const handleInStock = () => onChange({ ...filters, inStock: filters.inStock === 'true' ? '' : 'true' });
  const clearAll = () => onChange({ sort: filters.sort });

  return (
    <div className="card p-5 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-900 dark:text-white">Filters</h3>
        <button onClick={clearAll} className="text-xs text-blue-600 hover:underline">Clear All</button>
      </div>

      {/* Price Range */}
      <div>
        <h4 className="text-sm font-semibold text-gray-700 dark:text-slate-300 mb-3">Price Range</h4>
        <div className="space-y-1.5">
          {PRICE_RANGES.map(range => {
            const active = filters.minPrice == range.min && (range.max === '' ? !filters.maxPrice : filters.maxPrice == range.max);
            return (
              <button key={range.label} onClick={() => handlePriceRange(range)}
                className={`w-full text-left text-sm px-3 py-1.5 rounded-lg transition-colors ${active ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-medium' : 'text-gray-600 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-700'}`}>
                {range.label}
              </button>
            );
          })}
        </div>
        {/* Custom price range */}
        <div className="flex gap-2 mt-3">
          <input type="number" placeholder="Min" value={priceRange.min}
            onChange={e => setPriceRange(p => ({ ...p, min: e.target.value }))}
            className="input-field text-sm py-1.5" />
          <input type="number" placeholder="Max" value={priceRange.max}
            onChange={e => setPriceRange(p => ({ ...p, max: e.target.value }))}
            className="input-field text-sm py-1.5" />
          <button onClick={() => onChange({ ...filters, minPrice: priceRange.min, maxPrice: priceRange.max })}
            className="btn-primary text-xs py-1.5 px-3 flex-shrink-0">Go</button>
        </div>
      </div>

      {/* Rating */}
      <div>
        <h4 className="text-sm font-semibold text-gray-700 dark:text-slate-300 mb-3">Customer Rating</h4>
        <div className="space-y-1.5">
          {[4, 3, 2, 1].map(r => (
            <button key={r} onClick={() => handleRating(r)}
              className={`w-full text-left flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors ${filters.rating == r ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 font-medium' : 'text-gray-600 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-700'}`}>
              <span>{'⭐'.repeat(r)}</span> & above
            </button>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div>
        <h4 className="text-sm font-semibold text-gray-700 dark:text-slate-300 mb-3">Availability</h4>
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={filters.inStock === 'true'} onChange={handleInStock}
            className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
          <span className="text-sm text-gray-600 dark:text-slate-400">In Stock Only</span>
        </label>
      </div>
    </div>
  );
};

const ProductList = () => {
  const dispatch = useDispatch();
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { list: products, total, totalPages, loading } = useSelector(s => s.products);
  const [layout, setLayout] = useState('grid');
  const [showFilters, setShowFilters] = useState(false);

  const getFiltersFromParams = useCallback(() => ({
    q: searchParams.get('q') || '',
    sort: searchParams.get('sort') || 'newest',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    rating: searchParams.get('rating') || '',
    inStock: searchParams.get('inStock') || '',
    page: searchParams.get('page') || '1',
    limit: '24',
    ...(slug && { category: slug }),
  }), [searchParams, slug]);

  useEffect(() => {
    const params = getFiltersFromParams();
    const cleanParams = Object.fromEntries(Object.entries(params).filter(([_, v]) => v !== ''));
    dispatch(fetchProducts(cleanParams));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [dispatch, getFiltersFromParams]);

  const updateFilters = (newFilters) => {
    const params = Object.fromEntries(Object.entries({ ...getFiltersFromParams(), ...newFilters, page: '1' }).filter(([_, v]) => v !== ''));
    setSearchParams(params);
  };

  const filters = getFiltersFromParams();
  const currentPage = parseInt(filters.page) || 1;

  const title = slug
    ? slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
    : filters.q ? `Results for "${filters.q}"` : 'All Products';

  return (
    <div className="page-container animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{title}</h1>
          {!loading && <p className="text-sm text-gray-500 dark:text-slate-400 mt-0.5">{total.toLocaleString()} products found</p>}
        </div>
        <div className="flex items-center gap-3">
          {/* Sort */}
          <select value={filters.sort} onChange={e => updateFilters({ sort: e.target.value })}
            className="input-field text-sm py-2 w-auto">
            {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>

          {/* Layout toggle */}
          <div className="flex border border-gray-200 dark:border-slate-600 rounded-lg overflow-hidden">
            <button onClick={() => setLayout('grid')} className={`p-2 ${layout === 'grid' ? 'bg-blue-600 text-white' : 'text-gray-500 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-700'}`}>
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/></svg>
            </button>
            <button onClick={() => setLayout('list')} className={`p-2 ${layout === 'list' ? 'bg-blue-600 text-white' : 'text-gray-500 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-700'}`}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16"/></svg>
            </button>
          </div>

          {/* Mobile filter button */}
          <button onClick={() => setShowFilters(!showFilters)} className="btn-secondary text-sm py-2 sm:hidden">
            🔧 Filters
          </button>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Filter sidebar */}
        <aside className={`w-64 flex-shrink-0 ${showFilters ? 'block' : 'hidden'} sm:block`}>
          <FilterPanel filters={filters} onChange={updateFilters} />
        </aside>

        {/* Products */}
        <div className="flex-1 min-w-0">
          {loading && products.length === 0 ? (
            <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
          ) : products.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-5xl mb-4">🔍</p>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No products found</h3>
              <p className="text-gray-500 dark:text-slate-400">Try adjusting your filters or search terms</p>
            </div>
          ) : (
            <>
              <div className={layout === 'grid'
                ? 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4'
                : 'flex flex-col gap-3'}>
                {products.map(p => <ProductCard key={p._id} product={p} layout={layout} />)}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-2 mt-8">
                  <button disabled={currentPage <= 1} onClick={() => updateFilters({ page: currentPage - 1 })}
                    className="px-4 py-2 btn-secondary text-sm disabled:opacity-40">← Prev</button>
                  <div className="flex gap-1">
                    {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                      const page = i + 1;
                      return (
                        <button key={page} onClick={() => updateFilters({ page })}
                          className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${page === currentPage ? 'bg-blue-600 text-white' : 'bg-white dark:bg-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-600 border border-gray-200 dark:border-slate-600'}`}>
                          {page}
                        </button>
                      );
                    })}
                  </div>
                  <button disabled={currentPage >= totalPages} onClick={() => updateFilters({ page: currentPage + 1 })}
                    className="px-4 py-2 btn-secondary text-sm disabled:opacity-40">Next →</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductList;
