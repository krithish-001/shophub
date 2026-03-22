/**
 * @file pages/seller/AddProduct.js
 * @description Create or edit a product listing.
 */
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { productAPI, categoryAPI, uploadAPI } from '../../services/api';
import toast from 'react-hot-toast';

const AddProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [form, setForm] = useState({
    name: '', description: '', shortDescription: '', price: '', comparePrice: '',
    brand: '', stock: '', sku: '', category: '', tags: '',
    freeShipping: false, shippingCost: 0, weight: '',
    metaTitle: '', metaDescription: '',
    attributes: [],
  });
  const [images, setImages] = useState([]);
  const [newImages, setNewImages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [saving, setSaving] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [newAttr, setNewAttr] = useState({ key: '', value: '' });

  useEffect(() => {
    categoryAPI.getAll().then(r => setCategories(r.data.categories || []));
    if (isEdit) {
      productAPI.getOne(id).then(r => {
        const p = r.data.product;
        setForm({
          name: p.name || '', description: p.description || '', shortDescription: p.shortDescription || '',
          price: p.price || '', comparePrice: p.comparePrice || '', brand: p.brand || '',
          stock: p.stock || '', sku: p.sku || '', category: p.category?._id || p.category || '',
          tags: (p.tags || []).join(', '), freeShipping: p.freeShipping || false,
          shippingCost: p.shippingCost || 0, weight: p.weight || '',
          metaTitle: p.metaTitle || '', metaDescription: p.metaDescription || '',
          attributes: p.attributes || [],
        });
        setImages(p.images || []);
      });
    }
  }, [id, isEdit]);

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setUploadingImages(true);
    try {
      const formData = new FormData();
      files.forEach(f => formData.append('images', f));
      formData.append('folder', 'ecommerce/products');
      const res = await uploadAPI.uploadImages(formData);
      setImages(prev => [...prev, ...res.data.images]);
      toast.success(`${files.length} image(s) uploaded`);
    } catch (err) {
      toast.error(err.message || 'Image upload failed');
    } finally { setUploadingImages(false); }
  };

  const removeImage = (idx) => setImages(prev => prev.filter((_, i) => i !== idx));

  const addAttribute = () => {
    if (!newAttr.key || !newAttr.value) return;
    setForm(f => ({ ...f, attributes: [...f.attributes, { ...newAttr }] }));
    setNewAttr({ key: '', value: '' });
  };

  const removeAttribute = (idx) => setForm(f => ({ ...f, attributes: f.attributes.filter((_, i) => i !== idx) }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (images.length === 0) { toast.error('Please upload at least one product image'); return; }
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: parseFloat(form.price),
        comparePrice: form.comparePrice ? parseFloat(form.comparePrice) : undefined,
        stock: parseInt(form.stock),
        weight: form.weight ? parseFloat(form.weight) : undefined,
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
        images,
      };

      if (isEdit) {
        await productAPI.update(id, payload);
        toast.success('Product updated successfully!');
      } else {
        await productAPI.create(payload);
        toast.success('Product submitted for review!');
      }
      navigate('/seller/products');
    } catch (err) {
      toast.error(err.message || 'Failed to save product');
    } finally { setSaving(false); }
  };

  const set = (field, value) => setForm(f => ({ ...f, [field]: value }));

  return (
    <div className="p-6 max-w-4xl animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/seller/products')} className="text-blue-600 hover:underline text-sm">← Back</button>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{isEdit ? 'Edit Product' : 'Add New Product'}</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="card p-5 space-y-4">
          <h2 className="font-semibold text-gray-900 dark:text-white">Basic Information</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">Product Name *</label>
            <input required value={form.name} onChange={e => set('name', e.target.value)} className="input-field" placeholder="e.g. Samsung Galaxy S24 Ultra 256GB" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">Category *</label>
              <select required value={form.category} onChange={e => set('category', e.target.value)} className="input-field">
                <option value="">Select a category</option>
                {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">Brand</label>
              <input value={form.brand} onChange={e => set('brand', e.target.value)} className="input-field" placeholder="e.g. Samsung" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">Short Description</label>
            <input value={form.shortDescription} onChange={e => set('shortDescription', e.target.value)} className="input-field" placeholder="One-line product summary (shown in listings)" maxLength={500} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">Full Description *</label>
            <textarea required rows={5} value={form.description} onChange={e => set('description', e.target.value)} className="input-field resize-none" placeholder="Detailed product description, features, specifications..." />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">Tags (comma separated)</label>
            <input value={form.tags} onChange={e => set('tags', e.target.value)} className="input-field" placeholder="smartphone, android, 5g, samsung" />
          </div>
        </div>

        {/* Images */}
        <div className="card p-5 space-y-4">
          <h2 className="font-semibold text-gray-900 dark:text-white">Product Images *</h2>
          <div className="flex flex-wrap gap-3">
            {images.map((img, i) => (
              <div key={i} className="relative w-24 h-24 rounded-xl overflow-hidden border-2 border-gray-200 dark:border-slate-600 group">
                <img src={img.url} alt="" className="w-full h-full object-cover" />
                {i === 0 && <span className="absolute top-1 left-1 bg-blue-600 text-white text-xs px-1.5 rounded font-medium">Main</span>}
                <button type="button" onClick={() => removeImage(i)}
                  className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">×</button>
              </div>
            ))}
            <label className={`w-24 h-24 border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-colors ${uploadingImages ? 'border-blue-400 bg-blue-50' : 'border-gray-300 dark:border-slate-600 hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/10'}`}>
              {uploadingImages ? (
                <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span className="text-2xl text-gray-400">+</span>
                  <span className="text-xs text-gray-400 mt-1">Upload</span>
                </>
              )}
              <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" disabled={uploadingImages} />
            </label>
          </div>
          <p className="text-xs text-gray-400">Upload up to 5 images. First image will be the main product image. Max 5MB each.</p>
        </div>

        {/* Pricing & Stock */}
        <div className="card p-5 space-y-4">
          <h2 className="font-semibold text-gray-900 dark:text-white">Pricing & Inventory</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">Selling Price (₹) *</label>
              <input type="number" required min="0" step="0.01" value={form.price} onChange={e => set('price', e.target.value)} className="input-field" placeholder="999" />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">MRP / Compare Price (₹)</label>
              <input type="number" min="0" step="0.01" value={form.comparePrice} onChange={e => set('comparePrice', e.target.value)} className="input-field" placeholder="1299" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">Stock Quantity *</label>
              <input type="number" required min="0" value={form.stock} onChange={e => set('stock', e.target.value)} className="input-field" placeholder="100" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">SKU</label>
              <input value={form.sku} onChange={e => set('sku', e.target.value)} className="input-field" placeholder="PROD-001" />
            </div>
          </div>
          {form.price && form.comparePrice && parseFloat(form.comparePrice) > parseFloat(form.price) && (
            <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-700 rounded-lg px-3 py-2 text-sm text-green-700 dark:text-green-400">
              ✓ Discount: {Math.round((1 - parseFloat(form.price) / parseFloat(form.comparePrice)) * 100)}% off (customers save ₹{(parseFloat(form.comparePrice) - parseFloat(form.price)).toLocaleString()})
            </div>
          )}
        </div>

        {/* Shipping */}
        <div className="card p-5 space-y-4">
          <h2 className="font-semibold text-gray-900 dark:text-white">Shipping</h2>
          <div className="flex items-center gap-3">
            <input type="checkbox" id="freeShipping" checked={form.freeShipping} onChange={e => set('freeShipping', e.target.checked)} className="w-4 h-4 rounded" />
            <label htmlFor="freeShipping" className="text-sm font-medium text-gray-700 dark:text-slate-300">Offer Free Shipping</label>
          </div>
          {!form.freeShipping && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">Shipping Cost (₹)</label>
                <input type="number" min="0" value={form.shippingCost} onChange={e => set('shippingCost', e.target.value)} className="input-field" placeholder="49" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">Weight (grams)</label>
                <input type="number" min="0" value={form.weight} onChange={e => set('weight', e.target.value)} className="input-field" placeholder="500" />
              </div>
            </div>
          )}
        </div>

        {/* Attributes */}
        <div className="card p-5 space-y-4">
          <h2 className="font-semibold text-gray-900 dark:text-white">Specifications / Attributes</h2>
          {form.attributes.length > 0 && (
            <div className="border border-gray-200 dark:border-slate-600 rounded-xl overflow-hidden">
              {form.attributes.map((attr, i) => (
                <div key={i} className={`flex items-center text-sm ${i % 2 === 0 ? 'bg-gray-50 dark:bg-slate-700/30' : ''}`}>
                  <span className="w-40 px-4 py-2.5 font-medium text-gray-600 dark:text-slate-400 flex-shrink-0">{attr.key}</span>
                  <span className="flex-1 px-4 py-2.5 text-gray-900 dark:text-white">{attr.value}</span>
                  <button type="button" onClick={() => removeAttribute(i)} className="px-3 text-red-400 hover:text-red-600">×</button>
                </div>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            <input value={newAttr.key} onChange={e => setNewAttr(a => ({ ...a, key: e.target.value }))} placeholder="e.g. RAM" className="input-field flex-1 text-sm" />
            <input value={newAttr.value} onChange={e => setNewAttr(a => ({ ...a, value: e.target.value }))} placeholder="e.g. 8GB" className="input-field flex-1 text-sm" />
            <button type="button" onClick={addAttribute} className="btn-secondary px-4 text-sm flex-shrink-0">Add</button>
          </div>
        </div>

        {/* SEO */}
        <div className="card p-5 space-y-4">
          <h2 className="font-semibold text-gray-900 dark:text-white">SEO (Optional)</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">Meta Title</label>
            <input value={form.metaTitle} onChange={e => set('metaTitle', e.target.value)} className="input-field" placeholder="Custom page title for search engines" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">Meta Description</label>
            <textarea rows={2} value={form.metaDescription} onChange={e => set('metaDescription', e.target.value)} className="input-field resize-none" placeholder="Short description for search engine results" maxLength={160} />
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-3">
          <button type="submit" disabled={saving || uploadingImages} className="btn-primary py-3 px-8 flex items-center gap-2">
            {saving ? (
              <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Saving...</>
            ) : isEdit ? 'Update Product' : 'Submit for Review'}
          </button>
          <button type="button" onClick={() => navigate('/seller/products')} className="btn-secondary py-3 px-6">Cancel</button>
        </div>

        {!isEdit && (
          <p className="text-xs text-gray-400 dark:text-slate-500">
            ℹ️ Your product will be reviewed by our admin team before going live. This usually takes 1-2 business days.
          </p>
        )}
      </form>
    </div>
  );
};

export default AddProduct;
