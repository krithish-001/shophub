import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { authAPI } from '../../services/api';

const VerifyEmail = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('verifying');

  React.useEffect(() => {
    authAPI.verifyEmail(token).then(() => { setStatus('success'); setTimeout(() => navigate('/login'), 3000); })
      .catch(() => setStatus('error'));
  }, [token, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900 px-4">
      <div className="w-full max-w-md card p-8 text-center animate-slide-up">
        {status === 'verifying' && <><div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" /><p className="text-gray-600 dark:text-slate-400">Verifying your email...</p></>}
        {status === 'success' && <><span className="text-6xl">✅</span><h2 className="text-xl font-bold text-gray-900 dark:text-white mt-3">Email Verified!</h2><p className="text-gray-500 dark:text-slate-400 text-sm mt-1">Redirecting to login...</p></>}
        {status === 'error' && <><span className="text-6xl">❌</span><h2 className="text-xl font-bold text-gray-900 dark:text-white mt-3">Verification Failed</h2><p className="text-gray-500 dark:text-slate-400 text-sm mt-1">Link may have expired.</p><a href="/login" className="btn-primary inline-block mt-4">Go to Login</a></>}
      </div>
    </div>
  );
};
export default VerifyEmail;
