import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import supabase from '../../supabase/client';
import { useToast } from '../../context/ToastContext';

export default function EditProduct() {
  const { id } = useParams();
  const [formData, setFormData] = useState({
    name: '', category: '', type: '', scent_notes: '', price: '', badge: '', image_url: ''
  });
  const [imageFiles, setImageFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [categories, setCategories] = useState([]);
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchInitialData = async () => {
      setFetching(true);
      // Fetch Product
      const { data: pDetail, error: pError } = await supabase.from('products').select('*').eq('id', id).single();
      if (pError) {
        showToast('Product not found', 'error');
        navigate('/admin/products');
      } else {
        setFormData({ ...pDetail, badge: pDetail.badge || '', images: pDetail.images || [] });
        if (pDetail.images && pDetail.images.length > 0) setPreviews(pDetail.images);
        else if (pDetail.image_url) setPreviews([pDetail.image_url]);
      }

      // Fetch Categories
      const { data: cData, error: cError } = await supabase.from('categories').select('name').order('name');
      if (!cError && cData) {
        setCategories(cData.map(c => c.name));
      } else {
        const { data: prodCats } = await supabase.from('products').select('category');
        if (prodCats) {
          setCategories([...new Set(prodCats.map(p => p.category).filter(Boolean))]);
        }
      }
      setFetching(false);
    };
    fetchInitialData();
  }, [id]);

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
    let new_images = formData.images || [];

    if (imageFiles.length > 0) {
      try {
        const uploadPromises = imageFiles.map(async (file) => {
          const filename = `${Date.now()}_${Math.random().toString(36).substring(7)}_${file.name}`;
          const { data, error } = await supabase.storage.from('product-images').upload(filename, file);
          if (error) throw error;
          const { data: { publicUrl } } = supabase.storage.from('product-images').getPublicUrl(filename);
          return publicUrl;
        });
        new_images = await Promise.all(uploadPromises);
        new_image_url = new_images[0] || null;
      } catch (err) {
        setLoading(false);
        return showToast(err.message, 'error');
      }
    }

    const payload = {
      name: formData.name,
      category: formData.category,
      type: formData.type,
      scent_notes: formData.scent_notes,
      price: parseInt(formData.price),
      badge: formData.badge || null,
      image_url: new_image_url,
      images: new_images
    };

    const { error } = await supabase.from('products').update(payload).eq('id', id);

    if (error) {
      showToast(error.message, 'error');
    } else {
      showToast('Product updated successfully', 'success');
      navigate('/admin/products');
    }
    
    setLoading(false);
  };

  if (fetching) return <div className="flex h-64 items-center justify-center"><div className="w-8 h-8 border-4 border-navy border-t-white rounded-full animate-spin"></div></div>;

  return (
    <div className="flex flex-col gap-6 font-sans max-w-3xl">
      <h1 className="text-2xl font-bold font-serif text-navy uppercase tracking-widest">Edit Product</h1>

      <div className="bg-white p-6 md:p-8 rounded-sm shadow-sm border border-gray-100">
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-[10px] tracking-widest uppercase font-bold text-gray-500">Product Name *</label>
              <input 
                type="text" 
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
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[10px] tracking-widest uppercase font-bold text-gray-500">Type *</label>
              <input 
                type="text" 
                value={formData.type}
                onChange={e => setFormData({...formData, type: e.target.value})}
                className={`w-full p-3 text-xs border ${errors.type ? 'border-red-500' : 'border-gray-200'} rounded-sm focus:outline-none focus:border-navy bg-white text-black`}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[10px] tracking-widest uppercase font-bold text-gray-500">Price (PKR) *</label>
              <input 
                type="number" 
                min="1"
                value={formData.price}
                onChange={e => setFormData({...formData, price: e.target.value})}
                className={`w-full p-3 text-xs border ${errors.price ? 'border-red-500' : 'border-gray-200'} rounded-sm focus:outline-none focus:border-navy bg-white text-black`}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] tracking-widest uppercase font-bold text-gray-500">Scent Notes *</label>
            <input 
              type="text" 
              value={formData.scent_notes}
              onChange={e => setFormData({...formData, scent_notes: e.target.value})}
              className={`w-full p-3 text-xs border border-gray-200 rounded-sm focus:outline-none focus:border-navy bg-white text-black`}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] tracking-widest uppercase font-bold text-gray-500">Badge (Optional)</label>
            <input 
              type="text" 
              value={formData.badge}
              onChange={e => setFormData({...formData, badge: e.target.value})}
              className="w-full p-3 text-xs border border-gray-200 rounded-sm focus:outline-none focus:border-navy bg-white text-black"
            />
          </div>

          <div className="flex flex-col gap-2 pt-4 border-t border-gray-100">
            <label className="text-[10px] tracking-widest uppercase font-bold text-gray-500">Update Product Image (Optional)</label>
            <input 
              type="file" 
              multiple
              accept=".jpg,.jpeg,.png,.webp"
              onChange={handleImageChange}
              className="text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-sm file:border-0 file:text-xs file:font-semibold file:bg-navy/5 file:text-navy hover:file:bg-navy/10"
            />
            {errors.image && <span className="text-[10px] text-red-500 font-bold mt-1">{errors.image}</span>}
            
            <p className="text-[9px] text-gray-400 mt-2 uppercase font-bold tracking-widest">Uploading new images completely overwrites previous gallery.</p>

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
              {loading ? <div className="w-4 h-4 border-2 border-t-white border-white/30 rounded-full animate-spin"></div> : 'Update Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
