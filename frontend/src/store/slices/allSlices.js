/**
 * @file store/slices/productSlice.js
 */
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { productAPI } from '../../services/api';

export const fetchProducts = createAsyncThunk('products/fetchAll', async (params, { rejectWithValue }) => {
  try { return (await productAPI.getAll(params)).data; } catch (e) { return rejectWithValue(e.message); }
});
export const fetchProduct = createAsyncThunk('products/fetchOne', async (id, { rejectWithValue }) => {
  try { return (await productAPI.getOne(id)).data.product; } catch (e) { return rejectWithValue(e.message); }
});
export const fetchRecommendations = createAsyncThunk('products/recommendations', async (_, { rejectWithValue }) => {
  try { return (await productAPI.getRecommendations()).data.products; } catch (e) { return rejectWithValue(e.message); }
});
export const fetchFlashSale = createAsyncThunk('products/flashSale', async (_, { rejectWithValue }) => {
  try { return (await productAPI.getFlashSale()).data.products; } catch (e) { return rejectWithValue(e.message); }
});

const productSlice = createSlice({
  name: 'products',
  initialState: {
    list: [], currentProduct: null, recommendations: [], flashSale: [],
    total: 0, totalPages: 0, currentPage: 1, loading: false, error: null, filters: {},
  },
  reducers: {
    setFilters: (state, action) => { state.filters = action.payload; },
    clearProduct: (state) => { state.currentProduct = null; },
  },
  extraReducers: (b) => {
    b.addCase(fetchProducts.pending, (s) => { s.loading = true; })
     .addCase(fetchProducts.fulfilled, (s, a) => { s.loading = false; s.list = a.payload.products || []; s.total = a.payload.total; s.totalPages = a.payload.totalPages; s.currentPage = a.payload.currentPage; })
     .addCase(fetchProducts.rejected, (s, a) => { s.loading = false; s.error = a.payload; })
     .addCase(fetchProduct.pending, (s) => { s.loading = true; })
     .addCase(fetchProduct.fulfilled, (s, a) => { s.loading = false; s.currentProduct = a.payload; })
     .addCase(fetchProduct.rejected, (s, a) => { s.loading = false; s.error = a.payload; })
     .addCase(fetchRecommendations.fulfilled, (s, a) => { s.recommendations = a.payload; })
     .addCase(fetchFlashSale.fulfilled, (s, a) => { s.flashSale = a.payload; });
  },
});
export const { setFilters, clearProduct } = productSlice.actions;
export const productReducer = productSlice.reducer;

/**
 * @file store/slices/wishlistSlice.js
 */
import { createSlice as createSlice2, createAsyncThunk as cat2 } from '@reduxjs/toolkit';
import { wishlistAPI } from '../../services/api';
import toast from 'react-hot-toast';

export const fetchWishlist = cat2('wishlist/fetch', async () => (await wishlistAPI.get()).data.wishlist);
export const toggleWishlist = cat2('wishlist/toggle', async (productId, { rejectWithValue }) => {
  try {
    const res = await wishlistAPI.toggle(productId);
    toast.success(res.data.inWishlist ? '❤️ Added to wishlist' : 'Removed from wishlist');
    return { productId, inWishlist: res.data.inWishlist };
  } catch (e) { return rejectWithValue(e.message); }
});

export const wishlistSlice = createSlice2({
  name: 'wishlist',
  initialState: { items: [], loading: false },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchWishlist.fulfilled, (s, a) => { s.items = a.payload || []; })
     .addCase(toggleWishlist.fulfilled, (s, a) => {
       if (a.payload.inWishlist) {
         // Will be refreshed on next fetch
       } else {
         s.items = s.items.filter(i => i._id !== a.payload.productId);
       }
     });
  },
});
export const wishlistReducer = wishlistSlice.reducer;

/**
 * @file store/slices/uiSlice.js
 */
import { createSlice as cs3 } from '@reduxjs/toolkit';

export const uiSlice = cs3({
  name: 'ui',
  initialState: {
    darkMode: localStorage.getItem('darkMode') === 'true',
    mobileMenuOpen: false,
    searchOpen: false,
    language: localStorage.getItem('language') || 'en',
    currency: 'INR',
  },
  reducers: {
    toggleDarkMode: (state) => {
      state.darkMode = !state.darkMode;
      localStorage.setItem('darkMode', state.darkMode);
      document.documentElement.classList.toggle('dark', state.darkMode);
    },
    setDarkMode: (state, action) => {
      state.darkMode = action.payload;
      localStorage.setItem('darkMode', action.payload);
      document.documentElement.classList.toggle('dark', action.payload);
    },
    toggleMobileMenu: (state) => { state.mobileMenuOpen = !state.mobileMenuOpen; },
    closeMobileMenu: (state) => { state.mobileMenuOpen = false; },
    toggleSearch: (state) => { state.searchOpen = !state.searchOpen; },
    setLanguage: (state, action) => { state.language = action.payload; localStorage.setItem('language', action.payload); },
  },
});
export const { toggleDarkMode, setDarkMode, toggleMobileMenu, closeMobileMenu, toggleSearch, setLanguage } = uiSlice.actions;
export const uiReducer = uiSlice.reducer;

/**
 * @file store/slices/notificationSlice.js
 */
import { createSlice as cs4, createAsyncThunk as cat4 } from '@reduxjs/toolkit';
import { notificationAPI } from '../../services/api';

export const fetchNotifications = cat4('notifications/fetch', async () => (await notificationAPI.getAll()).data);
export const markAllRead = cat4('notifications/markAllRead', async () => { await notificationAPI.markAllRead(); });

export const notificationSlice = cs4({
  name: 'notifications',
  initialState: { items: [], unreadCount: 0, loading: false },
  reducers: {
    addNotification: (state, action) => {
      state.items.unshift(action.payload);
      state.unreadCount += 1;
    },
  },
  extraReducers: (b) => {
    b.addCase(fetchNotifications.fulfilled, (s, a) => { s.items = a.payload.notifications || []; s.unreadCount = a.payload.unreadCount || 0; })
     .addCase(markAllRead.fulfilled, (s) => { s.unreadCount = 0; s.items = s.items.map(n => ({ ...n, isRead: true })); });
  },
});
export const { addNotification } = notificationSlice.actions;
export const notificationReducer = notificationSlice.reducer;
