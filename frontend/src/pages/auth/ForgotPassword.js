/**
 * @file pages/auth/ForgotPassword.js
 */
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { authAPI } from '../../services/api';
import toast from 'react-hot-toast';

export const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authAPI.forgotPassword(email);
      setSent(true);
      toast.success('Reset link sent! Check your email.');
    } catch (err) { toast.error(err.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900 px-4">
      <div className="w-full max-w-md card p-8 animate-slide-up">
        <div className="text-center mb-6">
          <span className="text-5xl">🔐</span>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mt-3">Forgot Password?</h1>
          <p className="text-gray-500 dark:text-slate-400 text-sm mt-1">Enter your email and we'll send a reset link</p>
        </div>
        {sent ? (
          <div className="text-center space-y-4">
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 rounded-xl p-4">
              <p className="text-green-700 dark:text-green-400 text-sm font-medium">✅ Reset link sent to <strong>{email}</strong></p>
              <p className="text-green-600 dark:text-green-500 text-xs mt-1">Check your inbox. Link expires in 30 minutes.</p>
            </div>
            <Link to="/login" className="btn-primary block text-center">Back to Login</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">Email Address</label>
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="input-field" placeholder="you@example.com" />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
            <p className="text-center text-sm"><Link to="/login" className="text-blue-600 hover:underline">← Back to Login</Link></p>
          </form>
        )}
      </div>
    </div>
  );
};
export default ForgotPassword;
