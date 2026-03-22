/**
 * @file pages/admin/Sellers.js
 */
import React, { useEffect, useState } from 'react';
import { adminAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

export const AdminSellers = () => {
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');

  const load = () => { setLoading(true); adminAPI.getSellers({ status: filter }).then(r => setSellers(r.data.sellers || [])).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, [filter]);

  const approve = async (id) => { await adminAPI.approveSeller(id); toast.success('Seller approved! 🎉'); load(); };
  const reject = async (id) => { const reason = prompt('Rejection reason:'); if (reason) { await adminAPI.rejectSeller(id, reason); toast.success('Seller rejected'); load(); } };

  return (
    <div className="p-6 space-y-5 animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Seller Management</h1>
      <div className="flex gap-2">
        {['pending', 'approved', 'rejected'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize transition-colors ${filter === s ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-slate-300'}`}>
            {s}
          </button>
        ))}
      </div>
      {loading ? <LoadingSpinner /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sellers.map(seller => (
            <div key={seller._id} className="card p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">{seller.storeName}</p>
                  <p className="text-sm text-gray-500 dark:text-slate-400">{seller.user?.name}</p>
                  <p className="text-xs text-gray-400">{seller.user?.email}</p>
                </div>
                <span className={`badge text-xs capitalize ${seller.status === 'approved' ? 'bg-green-100 text-green-700' : seller.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>{seller.status}</span>
              </div>
              {seller.storeDescription && <p className="text-xs text-gray-500 dark:text-slate-400 line-clamp-2">{seller.storeDescription}</p>}
              <p className="text-xs text-gray-400">Applied: {new Date(seller.createdAt).toLocaleDateString()}</p>
              {seller.status === 'pending' && (
                <div className="flex gap-2 pt-1">
                  <button onClick={() => approve(seller._id)} className="flex-1 bg-green-50 hover:bg-green-100 text-green-700 text-sm font-medium py-2 rounded-lg transition-colors">✓ Approve</button>
                  <button onClick={() => reject(seller._id)} className="flex-1 bg-red-50 hover:bg-red-100 text-red-700 text-sm font-medium py-2 rounded-lg transition-colors">✕ Reject</button>
                </div>
              )}
            </div>
          ))}
          {!sellers.length && <div className="col-span-3 text-center text-gray-400 py-12">No {filter} sellers</div>}
        </div>
      )}
    </div>
  );
};
export default AdminSellers;
