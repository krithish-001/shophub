/**
 * @file pages/admin/Coupons.js
 */
import React, { useEffect, useState } from 'react';
import { couponAPI } from '../../services/api';
import toast from 'react-hot-toast';

export const AdminCoupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ code: '', description: '', type: 'percentage', value: '', minOrderAmount: 0, maxDiscount: '', validFrom: '', validUntil: '' });

  useEffect(() => { couponAPI.getAll().then(r => setCoupons(r.data.coupons || [])); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await couponAPI.create(form);
      toast.success('Coupon created!');
      setShowForm(false);
      couponAPI.getAll().then(r => setCoupons(r.data.coupons || []));
    } catch (err) { toast.error(err.message); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this coupon?')) return;
    await couponAPI.delete(id);
    setCoupons(c => c.filter(x => x._id !== id));
    toast.success('Coupon deleted');
  };

  return (
    <div className="p-6 space-y-5 animate-fade-in">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Coupon Management</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">+ New Coupon</button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="card p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2"><h3 className="font-semibold text-gray-900 dark:text-white mb-2">Create Coupon</h3></div>
          <div><label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Code</label><input required value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} className="input-field" placeholder="SAVE20" /></div>
          <div><label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Type</label>
            <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} className="input-field">
              <option value="percentage">Percentage</option>
              <option value="fixed">Fixed Amount</option>
              <option value="free_shipping">Free Shipping</option>
            </select>
          </div>
          <div><label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Value {form.type === 'percentage' ? '(%)' : '(₹)'}</label><input type="number" required value={form.value} onChange={e => setForm(f => ({ ...f, value: e.target.value }))} className="input-field" /></div>
          <div><label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Min Order (₹)</label><input type="number" value={form.minOrderAmount} onChange={e => setForm(f => ({ ...f, minOrderAmount: e.target.value }))} className="input-field" /></div>
          <div><label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Valid From</label><input type="date" required value={form.validFrom} onChange={e => setForm(f => ({ ...f, validFrom: e.target.value }))} className="input-field" /></div>
          <div><label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Valid Until</label><input type="date" required value={form.validUntil} onChange={e => setForm(f => ({ ...f, validUntil: e.target.value }))} className="input-field" /></div>
          <div className="sm:col-span-2"><label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Description</label><input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="input-field" placeholder="Describe this coupon" /></div>
          <div className="sm:col-span-2 flex gap-2">
            <button type="submit" className="btn-primary px-6">Create Coupon</button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-secondary px-6">Cancel</button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {coupons.map(c => (
          <div key={c._id} className={`card p-4 space-y-2 border-l-4 ${c.isActive ? 'border-green-500' : 'border-gray-300'}`}>
            <div className="flex justify-between items-start">
              <span className="font-mono font-bold text-lg text-gray-900 dark:text-white tracking-wider">{c.code}</span>
              <span className={`badge text-xs ${c.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{c.isActive ? 'Active' : 'Inactive'}</span>
            </div>
            <p className="text-sm text-gray-600 dark:text-slate-400">{c.description}</p>
            <div className="text-sm text-gray-700 dark:text-slate-300">
              <span className="font-semibold">{c.type === 'percentage' ? `${c.value}% off` : c.type === 'fixed' ? `₹${c.value} off` : 'Free shipping'}</span>
              {c.minOrderAmount > 0 && <span className="text-gray-500"> · Min ₹{c.minOrderAmount}</span>}
            </div>
            <p className="text-xs text-gray-400">Used: {c.usageCount}/{c.usageLimit || '∞'} · Expires: {new Date(c.validUntil).toLocaleDateString()}</p>
            <button onClick={() => handleDelete(c._id)} className="text-xs text-red-500 hover:underline">Delete</button>
          </div>
        ))}
        {!coupons.length && <p className="col-span-3 text-center text-gray-400 py-12">No coupons created yet</p>}
      </div>
    </div>
  );
};
export default AdminCoupons;
