/**
 * @file pages/seller/Products.js
 */
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { productAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const SellerProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    productAPI.getSellerProducts().then(r => setProducts(r.data.products || [])).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await productAPI.delete(id);
      toast.success('Product deleted');
      load();
    } catch (err) { toast.error(err.message); }
  };

  if (loading) return <div className="flex justify-center items-center h-64"><LoadingSpinner size="lg" /></div>;

  return (
    <div className="p-6 space-y-5 animate-fade-in">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Products ({products.length})</h1>
        <Link to="/seller/products/add" className="btn-primary">+ Add Product</Link>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-5xl mb-4">📦</p>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No products yet</h3>
          <Link to="/seller/products/add" className="btn-primary inline-block mt-2">Add Your First Product</Link>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-slate-700">
                <tr>
                  {['Product', 'Price', 'Stock', 'Sold', 'Status', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-slate-400 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                {products.map(p => (
                  <tr key={p._id} className="hover:bg-gray-50 dark:hover:bg-slate-700/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={p.images?.[0]?.url || 'https://via.placeholder.com/40'} alt=""
                          className="w-10 h-10 rounded-lg object-cover bg-gray-100"
                          onError={e => e.target.src = 'https://via.placeholder.com/40'} />
                        <div className="min-w-0">
                          <p className="font-medium text-gray-900 dark:text-white truncate max-w-48">{p.name}</p>
                          <p className="text-xs text-gray-500">{p.category?.name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">₹{p.price?.toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <span className={p.stock > 10 ? 'text-green-600' : p.stock > 0 ? 'text-orange-500' : 'text-red-600'}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-slate-400">{p.soldCount || 0}</td>
                    <td className="px-4 py-3">
                      <span className={`badge text-xs capitalize ${
                        p.status === 'active' ? 'bg-green-100 text-green-700' :
                        p.status === 'pending_approval' ? 'bg-yellow-100 text-yellow-700' :
                        p.status === 'rejected' ? 'bg-red-100 text-red-700' :
                        'bg-gray-100 text-gray-600'
                      }`}>{p.status?.replace(/_/g, ' ')}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <Link to={`/seller/products/edit/${p._id}`}
                          className="text-xs bg-blue-50 dark:bg-blue-900/20 text-blue-600 hover:bg-blue-100 px-2.5 py-1 rounded-lg font-medium transition-colors">
                          Edit
                        </Link>
                        <button onClick={() => handleDelete(p._id)}
                          className="text-xs bg-red-50 dark:bg-red-900/20 text-red-600 hover:bg-red-100 px-2.5 py-1 rounded-lg font-medium transition-colors">
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default SellerProducts;
