import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import supabase from '../../supabase/client';
import { useToast } from '../../context/ToastContext';

export default function AddProduct() {
  const [formData, setFormData] = useState({
    name: '', category: '', type: '', scent_notes: '', price: '', badge: ''
  });
  const [imageFiles, setImageFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    const validFiles = files.filter(file => validTypes.includes(file.type) && file.size <= 5 * 1024 * 1024);

    if (validFiles.length < files.length) {
      setErrors(prev => ({ ...prev, image: 'Some images skipped. JPG, PNG and WEBP under 5MB only.' }));
    } else {
      setErrors(prev => ({ ...prev, image: null }));
    }

    setImageFiles(validFiles);
    setPreviews(validFiles.map(f => URL.createObjectURL(f)));
  };

  useEffect(() => {
    const fetchCategories = async () => {
      const { data, error } = await supabase.from('categories').select('name').order('name');
      if (!error && data) {
        setCategories(data.map(c => c.name));
      } else {
        // Fallback: fetch unique categories from existing products
        const { data: pData } = await supabase.from('products').select('category');
        if (pData) {
          const unique = [...new Set(pData.map(p => p.category).filter(Boolean))];
          setCategories(unique);
        }
      }
    };
    fetchCategories();
  }, []);

  const validate = () => {
    const newErrors = {};
    if (!formData.name) newErrors.name = 'Name is required';
    if (!formData.category) newErrors.category = 'Category is required';
    if (!formData.type) newErrors.type = 'Type is required';
    if (!formData.scent_notes) newErrors.scent_notes = 'Scent notes are required';
    if (!formData.price || Number(formData.price) <= 0) newErrors.price = 'Valid price is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    
    setLoading(true);
    let image_urls = [];

    // Upload Images
    if (imageFiles.length > 0) {
      try {
        const uploadPromises = imageFiles.map(async (file) => {
          const filename = `${Date.now()}_${Math.random().toString(36).substring(7)}_${file.name}`;
          const { data, error } = await supabase.storage.from('product-images').upload(filename, file);
          if (error) throw error;
          const { data: { publicUrl } } = supabase.storage.from('product-images').getPublicUrl(filename);
          return publicUrl;
        });
        image_urls = await Promise.all(uploadPromises);
      } catch (err) {
        setLoading(false);
        return showToast(err.message, 'error');
      }
    }

    // Insert Product
    const payload = {
      ...formData,
      price: parseInt(formData.price),
      badge: formData.badge || null,
      image_url: image_urls[0] || null,
      images: image_urls
    };

    const { error } = await supabase.from('products').insert([payload]);

    if (error) {
      showToast(error.message, 'error');
    } else {
      showToast('Product added successfully', 'success');
      navigate('/admin/products');
    }
    
    setLoading(false);
  };

  return (
    <div className="flex flex-col gap-6 font-sans max-w-3xl">
      <h1 className="text-2xl font-bold font-serif text-navy uppercase tracking-widest">Add Product</h1>

      <div className="bg-white p-6 md:p-8 rounded-sm shadow-sm border border-gray-100">
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-[10px] tracking-widest uppercase font-bold text-gray-500">Product Name *</label>
              <input 
                type="text" 
                placeholder="e.g. Midnight Ink" 
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                className={`w-full p-3 text-xs border ${errors.name ? 'border-red-500' : 'border-gray-200'} rounded-sm focus:outline-none focus:border-navy bg-white text-black`}
              />
              {errors.name && <span className="text-[10px] text-red-500 font-bold">{errors.name}</span>}
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[10px] tracking-widest uppercase font-bold text-gray-500">Category *</label>
              <input 
                type="text" 
                list="category-options"
                placeholder="e.g. Men, Women, Unisex" 
                value={formData.category}
                onChange={e => setFormData({...formData, category: e.target.value})}
                className={`w-full p-3 text-xs border ${errors.category ? 'border-red-500' : 'border-gray-200'} rounded-sm focus:outline-none focus:border-navy bg-white text-black`}
              />
              <datalist id="category-options">
                {categories.map(cat => (
                  <option key={cat} value={cat} />
                ))}
                {!categories.includes('Men') && <option value="Men" />}
                {!categories.includes('Women') && <option value="Women" />}
                {!categories.includes('Unisex') && <option value="Unisex" />}
              </datalist>
              {errors.category && <span className="text-[10px] text-red-500 font-bold">{errors.category}</span>}
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[10px] tracking-widest uppercase font-bold text-gray-500">Type *</label>
              <input 
                type="text" 
                placeholder="e.g. EXTRAIT DE PARFUM" 
                value={formData.type}
                onChange={e => setFormData({...formData, type: e.target.value})}
                className={`w-full p-3 text-xs border ${errors.type ? 'border-red-500' : 'border-gray-200'} rounded-sm focus:outline-none focus:border-navy bg-white text-black`}
              />
              {errors.type && <span className="text-[10px] text-red-500 font-bold">{errors.type}</span>}
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[10px] tracking-widest uppercase font-bold text-gray-500">Price (PKR) *</label>
              <input 
                type="number" 
                min="1"
                placeholder="e.g. 2800" 
                value={formData.price}
                onChange={e => setFormData({...formData, price: e.target.value})}
                className={`w-full p-3 text-xs border ${errors.price ? 'border-red-500' : 'border-gray-200'} rounded-sm focus:outline-none focus:border-navy bg-white text-black`}
              />
              {errors.price && <span className="text-[10px] text-red-500 font-bold">{errors.price}</span>}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] tracking-widest uppercase font-bold text-gray-500">Scent Notes *</label>
            <input 
              type="text" 
              placeholder="e.g. OUD + SEA SALT + JUNIPER" 
              value={formData.scent_notes}
              onChange={e => setFormData({...formData, scent_notes: e.target.value})}
              className={`w-full p-3 text-xs border ${errors.scent_notes ? 'border-red-500' : 'border-gray-200'} rounded-sm focus:outline-none focus:border-navy bg-white text-black`}
            />
            {errors.scent_notes && <span className="text-[10px] text-red-500 font-bold">{errors.scent_notes}</span>}
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] tracking-widest uppercase font-bold text-gray-500">Badge (Optional)</label>
            <input 
              type="text" 
              placeholder="e.g. New Arrival" 
              value={formData.badge}
              onChange={e => setFormData({...formData, badge: e.target.value})}
              className="w-full p-3 text-xs border border-gray-200 rounded-sm focus:outline-none focus:border-navy bg-white text-black"
            />
          </div>

          <div className="flex flex-col gap-2 pt-4 border-t border-gray-100">
            <label className="text-[10px] tracking-widest uppercase font-bold text-gray-500">Product Image (Optional)</label>
            <input 
              type="file" 
              multiple
              accept=".jpg,.jpeg,.png,.webp"
              onChange={handleImageChange}
              className="text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-sm file:border-0 file:text-xs file:font-semibold file:bg-navy/5 file:text-navy hover:file:bg-navy/10"
            />
            {errors.image && <span className="text-[10px] text-red-500 font-bold mt-1">{errors.image}</span>}
            
            {previews.length > 0 && (
              <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
                {previews.map((src, i) => (
                  <div key={i} className="w-24 h-24 shrink-0 border border-gray-200 rounded-sm overflow-hidden bg-gray-50">
                    <img src={src} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-4 pt-6 border-t border-gray-100 mt-4">
            <button 
              type="button" 
              onClick={() => navigate('/admin/products')}
              className="flex-1 py-4 border border-gray-300 text-gray-700 text-[10px] font-bold tracking-widest uppercase rounded-sm hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={loading}
              className="flex-[2] py-4 bg-navy text-white text-[10px] font-bold tracking-widest uppercase rounded-sm hover:bg-[#1a2f5e] transition-colors flex items-center justify-center h-[50px]"
            >
              {loading ? <div className="w-4 h-4 border-2 border-t-white border-white/30 rounded-full animate-spin"></div> : 'Add Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
