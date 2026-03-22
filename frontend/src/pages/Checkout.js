/**
 * @file pages/Checkout.js
 */
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCart, selectCartTotal } from '../store/slices/cartSlice';
import { orderAPI, paymentAPI, userAPI } from '../services/api';
import toast from 'react-hot-toast';

const STEPS = ['Address', 'Payment', 'Review'];

const Checkout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, coupon } = useSelector(s => s.cart);
  const { user } = useSelector(s => s.auth);
  const cartTotal = useSelector(selectCartTotal);
  const [step, setStep] = useState(0);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [placing, setPlacing] = useState(false);
  const [newAddr, setNewAddr] = useState(false);
  const [addrForm, setAddrForm] = useState({ fullName: user?.name || '', phone: '', line1: '', line2: '', city: '', state: '', pincode: '', isDefault: false });

  const shipping = cartTotal >= 499 ? 0 : 49;
  const tax = Math.round(cartTotal * 0.18);
  const couponDiscount = coupon?.discount || 0;
  const total = cartTotal + shipping + tax - couponDiscount;

  useEffect(() => {
    if (!items.length) navigate('/cart');
    dispatch(fetchCart());
    userAPI.getAddresses().then(r => {
      const addrs = r.data.addresses || [];
      setAddresses(addrs);
      const def = addrs.find(a => a.isDefault) || addrs[0];
      if (def) setSelectedAddress(def._id);
    });
  }, []);

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const res = await userAPI.addAddress(addrForm);
      const addrs = res.data.addresses;
      setAddresses(addrs);
      const last = addrs[addrs.length - 1];
      setSelectedAddress(last._id);
      setNewAddr(false);
      toast.success('Address added');
    } catch (err) { toast.error(err.message); }
  };

  const initiateRazorpay = async (order) => {
    const payRes = await paymentAPI.createRazorpay(order._id);
    const { key, amount, currency, razorpayOrderId } = payRes.data;

    return new Promise((resolve, reject) => {
      const rzp = new window.Razorpay({
        key, amount, currency,
        name: 'ShopHub',
        description: `Order #${order.orderNumber}`,
        order_id: razorpayOrderId,
        prefill: { name: user.name, email: user.email },
        theme: { color: '#2563eb' },
        handler: async (response) => {
          try {
            await paymentAPI.verifyRazorpay({ ...response, orderId: order._id });
            resolve();
          } catch (err) { reject(err); }
        },
        modal: { ondismiss: () => reject(new Error('Payment cancelled')) },
      });
      rzp.open();
    });
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) { toast.error('Please select a delivery address'); return; }
    setPlacing(true);
    try {
      const orderRes = await orderAPI.create({
        shippingAddressId: selectedAddress,
        paymentMethod,
        couponCode: coupon?.code,
      });
      const order = orderRes.data.order;

      if (paymentMethod === 'razorpay') {
        if (!window.Razorpay) {
          toast.error('Razorpay not loaded. Please refresh.');
          setPlacing(false); return;
        }
        await initiateRazorpay(order);
      }

      navigate(`/order-success/${order._id}`);
    } catch (err) {
      if (err.message !== 'Payment cancelled') toast.error(err.message || 'Order placement failed');
    } finally { setPlacing(false); }
  };

  const StepIndicator = () => (
    <div className="flex items-center justify-center gap-2 mb-8">
      {STEPS.map((s, i) => (
        <React.Fragment key={s}>
          <div className={`flex items-center gap-2 ${i < step ? 'text-green-600' : i === step ? 'text-blue-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all ${i < step ? 'bg-green-600 border-green-600 text-white' : i === step ? 'bg-blue-600 border-blue-600 text-white' : 'border-gray-300 dark:border-slate-600'}`}>
              {i < step ? '✓' : i + 1}
            </div>
            <span className="text-sm font-medium hidden sm:block">{s}</span>
          </div>
          {i < STEPS.length - 1 && <div className={`flex-1 max-w-16 h-0.5 ${i < step ? 'bg-green-500' : 'bg-gray-200 dark:bg-slate-700'}`} />}
        </React.Fragment>
      ))}
    </div>
  );

  return (
    <div className="page-container max-w-4xl mx-auto animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Checkout</h1>
      <StepIndicator />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {/* Step 0: Address */}
          {step === 0 && (
            <div className="card p-5 space-y-4 animate-slide-up">
              <h2 className="font-semibold text-gray-900 dark:text-white text-lg">Delivery Address</h2>
              {addresses.map(addr => (
                <label key={addr._id} className={`flex items-start gap-3 p-4 border-2 rounded-xl cursor-pointer transition-all ${selectedAddress === addr._id ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/10' : 'border-gray-200 dark:border-slate-600 hover:border-gray-300 dark:hover:border-slate-500'}`}>
                  <input type="radio" name="address" value={addr._id} checked={selectedAddress === addr._id} onChange={() => setSelectedAddress(addr._id)} className="mt-1" />
                  <div className="text-sm">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-900 dark:text-white">{addr.fullName}</span>
                      <span className="badge bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300 text-xs">{addr.label}</span>
                      {addr.isDefault && <span className="badge bg-blue-100 dark:bg-blue-900/30 text-blue-600 text-xs">Default</span>}
                    </div>
                    <p className="text-gray-600 dark:text-slate-400 mt-0.5">{addr.line1}{addr.line2 ? `, ${addr.line2}` : ''}</p>
                    <p className="text-gray-600 dark:text-slate-400">{addr.city}, {addr.state} — {addr.pincode}</p>
                    <p className="text-gray-600 dark:text-slate-400">📞 {addr.phone}</p>
                  </div>
                </label>
              ))}

              {newAddr ? (
                <form onSubmit={handleAddAddress} className="border-2 border-blue-200 dark:border-blue-700 rounded-xl p-4 space-y-3">
                  <h3 className="font-medium text-gray-900 dark:text-white">Add New Address</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <input required placeholder="Full Name" value={addrForm.fullName} onChange={e => setAddrForm(f => ({ ...f, fullName: e.target.value }))} className="input-field text-sm col-span-2" />
                    <input required placeholder="Phone" value={addrForm.phone} onChange={e => setAddrForm(f => ({ ...f, phone: e.target.value }))} className="input-field text-sm" />
                    <input required placeholder="Pincode" value={addrForm.pincode} onChange={e => setAddrForm(f => ({ ...f, pincode: e.target.value }))} className="input-field text-sm" />
                    <input required placeholder="Address Line 1" value={addrForm.line1} onChange={e => setAddrForm(f => ({ ...f, line1: e.target.value }))} className="input-field text-sm col-span-2" />
                    <input placeholder="Address Line 2 (optional)" value={addrForm.line2} onChange={e => setAddrForm(f => ({ ...f, line2: e.target.value }))} className="input-field text-sm col-span-2" />
                    <input required placeholder="City" value={addrForm.city} onChange={e => setAddrForm(f => ({ ...f, city: e.target.value }))} className="input-field text-sm" />
                    <input required placeholder="State" value={addrForm.state} onChange={e => setAddrForm(f => ({ ...f, state: e.target.value }))} className="input-field text-sm" />
                  </div>
                  <div className="flex gap-2">
                    <button type="submit" className="btn-primary text-sm py-2">Save Address</button>
                    <button type="button" onClick={() => setNewAddr(false)} className="btn-secondary text-sm py-2">Cancel</button>
                  </div>
                </form>
              ) : (
                <button onClick={() => setNewAddr(true)} className="w-full border-2 border-dashed border-gray-300 dark:border-slate-600 rounded-xl p-4 text-sm text-gray-500 dark:text-slate-400 hover:border-blue-400 hover:text-blue-600 transition-colors flex items-center justify-center gap-2">
                  <span className="text-xl">+</span> Add New Address
                </button>
              )}

              <button onClick={() => { if (!selectedAddress) { toast.error('Please select an address'); return; } setStep(1); }}
                className="btn-primary w-full py-3">Continue to Payment →</button>
            </div>
          )}

          {/* Step 1: Payment */}
          {step === 1 && (
            <div className="card p-5 space-y-4 animate-slide-up">
              <h2 className="font-semibold text-gray-900 dark:text-white text-lg">Payment Method</h2>
              {[
                { id: 'razorpay', label: 'Razorpay', sub: 'UPI, Cards, Net Banking, Wallets', icon: '💳' },
                { id: 'cod', label: 'Cash on Delivery', sub: 'Pay when your order arrives', icon: '💵' },
              ].map(pm => (
                <label key={pm.id} className={`flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer transition-all ${paymentMethod === pm.id ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/10' : 'border-gray-200 dark:border-slate-600 hover:border-gray-300 dark:hover:border-slate-500'}`}>
                  <input type="radio" name="payment" value={pm.id} checked={paymentMethod === pm.id} onChange={() => setPaymentMethod(pm.id)} />
                  <span className="text-2xl">{pm.icon}</span>
                  <div>
                    <p className="font-semibold text-sm text-gray-900 dark:text-white">{pm.label}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400">{pm.sub}</p>
                  </div>
                </label>
              ))}
              <div className="flex gap-3">
                <button onClick={() => setStep(0)} className="btn-secondary flex-1 py-3">← Back</button>
                <button onClick={() => setStep(2)} className="btn-primary flex-1 py-3">Review Order →</button>
              </div>
            </div>
          )}

          {/* Step 2: Review */}
          {step === 2 && (
            <div className="card p-5 space-y-4 animate-slide-up">
              <h2 className="font-semibold text-gray-900 dark:text-white text-lg">Review Your Order</h2>
              {/* Items */}
              <div className="space-y-3">
                {items.map(item => (
                  <div key={item._id} className="flex gap-3 items-center">
                    <img src={item.product?.images?.[0]?.url || 'https://via.placeholder.com/50'} alt="" className="w-12 h-12 rounded-lg object-cover bg-gray-100" onError={e => e.target.src='https://via.placeholder.com/50'} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white line-clamp-1">{item.product?.name}</p>
                      <p className="text-xs text-gray-500 dark:text-slate-400">Qty: {item.quantity}</p>
                    </div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">₹{(item.price * item.quantity)?.toLocaleString()}</p>
                  </div>
                ))}
              </div>
              {/* Address */}
              {(() => {
                const addr = addresses.find(a => a._id === selectedAddress);
                return addr ? (
                  <div className="bg-gray-50 dark:bg-slate-700/30 rounded-xl p-3 text-sm">
                    <p className="font-semibold text-gray-700 dark:text-slate-300 mb-1">📍 Delivering to:</p>
                    <p className="text-gray-600 dark:text-slate-400">{addr.fullName}, {addr.line1}, {addr.city}, {addr.state} — {addr.pincode}</p>
                  </div>
                ) : null;
              })()}
              <div className="flex gap-3">
                <button onClick={() => setStep(1)} className="btn-secondary flex-1 py-3">← Back</button>
                <button onClick={handlePlaceOrder} disabled={placing}
                  className="btn-primary flex-1 py-3 flex items-center justify-center gap-2">
                  {placing ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Processing...</> : `Place Order ₹${total.toLocaleString()}`}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Order summary sidebar */}
        <div className="card p-4 space-y-3 h-fit sticky top-24">
          <h3 className="font-semibold text-gray-900 dark:text-white">Price Details</h3>
          <div className="space-y-2 text-sm text-gray-600 dark:text-slate-400">
            <div className="flex justify-between"><span>Subtotal ({items.length} items)</span><span>₹{cartTotal.toLocaleString()}</span></div>
            <div className="flex justify-between"><span>Delivery</span><span className={shipping === 0 ? 'text-green-600' : ''}>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span></div>
            <div className="flex justify-between"><span>GST (18%)</span><span>₹{tax.toLocaleString()}</span></div>
            {couponDiscount > 0 && <div className="flex justify-between text-green-600"><span>Coupon ({coupon?.code})</span><span>-₹{couponDiscount.toLocaleString()}</span></div>}
            <div className="border-t border-gray-100 dark:border-slate-700 pt-2 flex justify-between font-bold text-gray-900 dark:text-white text-base">
              <span>Total Payable</span><span>₹{total.toLocaleString()}</span>
            </div>
          </div>
          {shipping > 0 && <p className="text-xs text-blue-600">Add ₹{(499 - cartTotal).toLocaleString()} more for FREE delivery</p>}
        </div>
      </div>
    </div>
  );
};

export default Checkout;
