/**
 * @file pages/admin/Products.js
 */
import React, { useEffect, useState } from 'react';
import { adminAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

export const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('pending_approval');

  const load = (s) => { setLoading(true); adminAPI.getProducts({ status: s }).then(r => setProducts(r.data.products || [])).finally(() => setLoading(false)); };
  useEffect(() => { load(status); }, [status]);

  const approve = async (id) => { await adminAPI.approveProduct(id); toast.success('Product approved'); load(status); };
  const reject = async (id) => { const reason = prompt('Rejection reason:'); if (reason) { await adminAPI.rejectProduct(id, reason); toast.success('Product rejected'); load(status); } };

  return (
    <div className="p-6 space-y-5 animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Product Management</h1>
      <div className="flex gap-2">
        {['pending_approval', 'active', 'rejected', ''].map(s => (
          <button key={s} onClick={() => setStatus(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${status === s ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-200'}`}>
            {s || 'All'}
          </button>
        ))}
      </div>
      {loading ? <LoadingSpinner /> : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-slate-700">
                <tr>{['Product', 'Seller', 'Price', 'Stock', 'Status', 'Actions'].map(h => <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-slate-400 uppercase">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                {products.map(p => (
                  <tr key={p._id} className="hover:bg-gray-50 dark:hover:bg-slate-700/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <img src={p.images?.[0]?.url || 'https://via.placeholder.com/40'} alt="" className="w-10 h-10 rounded-lg object-cover" onError={e => e.target.src='https://via.placeholder.com/40'} />
                        <div className="min-w-0"><p className="font-medium text-gray-900 dark:text-white truncate max-w-48">{p.name}</p><p className="text-xs text-gray-500">{p.category?.name}</p></div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-slate-400">{p.seller?.name}</td>
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">₹{p.price?.toLocaleString()}</td>
                    <td className="px-4 py-3"><span className={p.stock > 0 ? 'text-green-600' : 'text-red-600'}>{p.stock}</span></td>
                    <td className="px-4 py-3"><span className={`badge capitalize text-xs ${p.status === 'active' ? 'bg-green-100 text-green-700' : p.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>{p.status?.replace(/_/g, ' ')}</span></td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1.5">
                        {p.status === 'pending_approval' && <>
                          <button onClick={() => approve(p._id)} className="text-xs bg-green-50 text-green-600 hover:bg-green-100 px-2.5 py-1 rounded-lg font-medium">Approve</button>
                          <button onClick={() => reject(p._id)} className="text-xs bg-red-50 text-red-600 hover:bg-red-100 px-2.5 py-1 rounded-lg font-medium">Reject</button>
                        </>}
                        {p.status === 'active' && <button onClick={() => reject(p._id)} className="text-xs bg-red-50 text-red-600 hover:bg-red-100 px-2.5 py-1 rounded-lg font-medium">Reject</button>}
                        {p.status === 'rejected' && <button onClick={() => approve(p._id)} className="text-xs bg-green-50 text-green-600 hover:bg-green-100 px-2.5 py-1 rounded-lg font-medium">Re-approve</button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!products.length && <p className="text-center text-gray-400 py-8">No products found</p>}
          </div>
        </div>
      )}
    </div>
  );
};
export default AdminProducts;
