/**
 * @file pages/NotFound.js
 */
import React from 'react';
import { Link } from 'react-router-dom';
const NotFound = () => (
  <div className="page-container text-center py-24 animate-slide-up">
    <p className="text-8xl mb-4 font-black text-gray-200 dark:text-slate-700">404</p>
    <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">Page Not Found</h1>
    <p className="text-gray-500 dark:text-slate-400 mb-8">The page you're looking for doesn't exist or has been moved.</p>
    <Link to="/" className="btn-primary px-8 py-3">Go to Homepage</Link>
  </div>
);
export default NotFound;
