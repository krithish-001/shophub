/**
 * @file pages/Profile.js
 */
import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { updateUser } from '../store/slices/authSlice';
import { userAPI } from '../services/api';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user } = useSelector(s => s.auth);
  const dispatch = useDispatch();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState('profile');

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await userAPI.updateProfile(form);
      dispatch(updateUser(res.data.user));
      toast.success('Profile updated!');
    } catch (err) { toast.error(err.message); }
    finally { setSaving(false); }
  };

  const tabs = [['profile', '👤 Profile'], ['security', '🔒 Security'], ['addresses', '📍 Addresses']];

  return (
    <div className="page-container max-w-3xl mx-auto animate-fade-in">
      <h1 className="section-title mb-6">My Account</h1>
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="card p-4 space-y-1 h-fit">
          <div className="text-center mb-4">
            <img src={user?.avatar?.url || `https://ui-avatars.com/api/?name=${user?.name}&background=3b82f6&color=fff&size=128`} alt="" className="w-16 h-16 rounded-full mx-auto mb-2 border-2 border-blue-500" />
            <p className="font-semibold text-sm text-gray-900 dark:text-white">{user?.name}</p>
            <p className="text-xs text-gray-500 dark:text-slate-400">{user?.email}</p>
            <span className="badge bg-blue-100 dark:bg-blue-900/30 text-blue-600 text-xs mt-1 capitalize">{user?.role}</span>
          </div>
          {tabs.map(([id, label]) => (
            <button key={id} onClick={() => setTab(id)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${tab === id ? 'bg-blue-600 text-white' : 'text-gray-600 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-700'}`}>
              {label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="sm:col-span-3 card p-5">
          {tab === 'profile' && (
            <form onSubmit={handleSave} className="space-y-4">
              <h2 className="font-semibold text-gray-900 dark:text-white text-lg">Profile Information</h2>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">Full Name</label>
                <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="input-field" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">Email</label>
                <input value={user?.email} disabled className="input-field opacity-60 cursor-not-allowed" />
                <p className="text-xs text-gray-400 mt-1">Email cannot be changed</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">Phone</label>
                <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className="input-field" placeholder="+91 98765 43210" />
              </div>
              <button type="submit" disabled={saving} className="btn-primary py-2.5 px-6">
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          )}

          {tab === 'security' && (
            <ChangePasswordForm />
          )}

          {tab === 'addresses' && (
            <AddressManager />
          )}
        </div>
      </div>
    </div>
  );
};

const ChangePasswordForm = () => {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirmPassword) { toast.error('Passwords do not match'); return; }
    setSaving(true);
    try { await userAPI.changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword }); toast.success('Password changed!'); setForm({ currentPassword: '', newPassword: '', confirmPassword: '' }); }
    catch (err) { toast.error(err.message); } finally { setSaving(false); }
  };
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="font-semibold text-gray-900 dark:text-white text-lg">Change Password</h2>
      {['currentPassword', 'newPassword', 'confirmPassword'].map(field => (
        <div key={field}>
          <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5 capitalize">{field.replace(/([A-Z])/g, ' $1').trim()}</label>
          <input type="password" value={form[field]} onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))} className="input-field" required minLength={field !== 'currentPassword' ? 8 : 1} />
        </div>
      ))}
      <button type="submit" disabled={saving} className="btn-primary py-2.5 px-6">{saving ? 'Saving...' : 'Update Password'}</button>
    </form>
  );
};

const AddressManager = () => {
  const [addresses, setAddresses] = React.useState([]);
  const [showForm, setShowForm] = React.useState(false);
  React.useEffect(() => { userAPI.getAddresses().then(r => setAddresses(r.data.addresses || [])); }, []);
  const handleDelete = async (id) => {
    await userAPI.deleteAddress(id);
    setAddresses(a => a.filter(addr => addr._id !== id));
    toast.success('Address removed');
  };
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-gray-900 dark:text-white text-lg">Saved Addresses</h2>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary text-sm py-1.5 px-4">+ Add New</button>
      </div>
      {addresses.map(addr => (
        <div key={addr._id} className="border border-gray-200 dark:border-slate-600 rounded-xl p-4 text-sm">
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-semibold text-gray-900 dark:text-white">{addr.fullName}</span>
                <span className="badge bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300 text-xs">{addr.label}</span>
                {addr.isDefault && <span className="badge bg-blue-100 dark:bg-blue-900/30 text-blue-600 text-xs">Default</span>}
              </div>
              <p className="text-gray-600 dark:text-slate-400">{addr.line1}{addr.line2 ? `, ${addr.line2}` : ''}</p>
              <p className="text-gray-600 dark:text-slate-400">{addr.city}, {addr.state} — {addr.pincode}</p>
              <p className="text-gray-600 dark:text-slate-400">📞 {addr.phone}</p>
            </div>
            <button onClick={() => handleDelete(addr._id)} className="text-red-500 hover:text-red-700 text-xs hover:underline">Remove</button>
          </div>
        </div>
      ))}
      {addresses.length === 0 && <p className="text-gray-500 dark:text-slate-400 text-sm text-center py-4">No addresses saved yet</p>}
    </div>
  );
};

export default Profile;
