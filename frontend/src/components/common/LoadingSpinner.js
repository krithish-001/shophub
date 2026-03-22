/**
 * @file components/common/LoadingSpinner.js
 */
import React from 'react';

export const LoadingSpinner = ({ fullscreen, size = 'md' }) => {
  const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' };
  const spinner = (
    <div className={`${sizes[size]} border-4 border-gray-200 dark:border-slate-700 border-t-blue-600 rounded-full animate-spin`} />
  );
  if (fullscreen) return (
    <div className="fixed inset-0 flex items-center justify-center bg-white dark:bg-slate-900 z-50">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin" />
        <p className="text-gray-500 dark:text-slate-400 text-sm">Loading...</p>
      </div>
    </div>
  );
  return spinner;
};

export default LoadingSpinner;
