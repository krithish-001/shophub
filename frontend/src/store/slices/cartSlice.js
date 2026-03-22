/**
 * @file store/slices/cartSlice.js
 */
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { cartAPI } from '../../services/api';
import toast from 'react-hot-toast';

export const fetchCart = createAsyncThunk('cart/fetch', async (_, { rejectWithValue }) => {
  try { return (await cartAPI.get()).data.cart; } catch (e) { return rejectWithValue(e.message); }
});
export const addToCart = createAsyncThunk('cart/add', async (data, { dispatch, rejectWithValue }) => {
  try {
    const res = await cartAPI.add(data);
    toast.success('Added to cart!');
    return res.data.cart;
  } catch (e) { toast.error(e.message); return rejectWithValue(e.message); }
});
export const updateCartItem = createAsyncThunk('cart/update', async ({ itemId, quantity }, { rejectWithValue }) => {
  try { return (await cartAPI.update(itemId, quantity)).data.cart; } catch (e) { return rejectWithValue(e.message); }
});
export const removeFromCart = createAsyncThunk('cart/remove', async (itemId, { rejectWithValue }) => {
  try { const res = await cartAPI.remove(itemId); toast.success('Removed from cart'); return res.data.cart; }
  catch (e) { return rejectWithValue(e.message); }
});
export const clearCart = createAsyncThunk('cart/clear', async () => { await cartAPI.clear(); return null; });
export const applyCoupon = createAsyncThunk('cart/applyCoupon', async (code, { rejectWithValue }) => {
  try { const res = await cartAPI.applyCoupon(code); toast.success('Coupon applied!'); return res.data; }
  catch (e) { toast.error(e.message); return rejectWithValue(e.message); }
});

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [], coupon: null, loading: false, error: null },
  reducers: { clearCoupon: (state) => { state.coupon = null; } },
  extraReducers: (b) => {
    const set = (state, action) => { state.loading = false; if (action.payload) { state.items = action.payload.items || []; state.coupon = action.payload.coupon || null; } };
    b.addCase(fetchCart.pending, (s) => { s.loading = true; })
     .addCase(fetchCart.fulfilled, set)
     .addCase(addToCart.fulfilled, set)
     .addCase(updateCartItem.fulfilled, set)
     .addCase(removeFromCart.fulfilled, set)
     .addCase(clearCart.fulfilled, (s) => { s.items = []; s.coupon = null; })
     .addCase(applyCoupon.fulfilled, (s, a) => { s.coupon = a.payload; });
  },
});
export const { clearCoupon } = cartSlice.actions;
export const selectCartTotal = (state) => state.cart.items.reduce((sum, i) => sum + ((i.price || i.product?.price || 0) * i.quantity), 0);
export const selectCartCount = (state) => state.cart.items.reduce((sum, i) => sum + i.quantity, 0);
export default cartSlice.reducer;
