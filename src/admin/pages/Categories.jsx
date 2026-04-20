import React, { useState, useEffect } from 'react';
import supabase from '../../supabase/client';
import { useToast } from '../../context/ToastContext';
import { Trash2, Plus, Loader2 } from 'lucide-react';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setLoading(true);
    // Try to fetch from 'categories' table, fallback to unique categories from 'products' if table missing
    const { data, error } = await supabase.from('categories').select('*').order('name');
    
    if (error) {
       // Fallback logic if table doesn't exist yet
       const { data: pData } = await supabase.from('products').select('category');
       if (pData) {
         const unique = [...new Set(pData.map(p => p.category))].map(name => ({ id: name, name }));
         setCategories(unique);
       }
    } else {
       setCategories(data);
    }
    setLoading(false);
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.trim()) return;

    setAdding(true);
    const { error } = await supabase.from('categories').insert([{ name: newCategory.trim() }]);

    if (error) {
      showToast(error.message, 'error');
    } else {
      showToast('Category added successfully', 'success');
      setNewCategory('');
      fetchCategories();
    }
    setAdding(false);
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;

    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error) {
      showToast(error.message, 'error');
    } else {
      showToast('Category deleted', 'success');
      fetchCategories();
    }
  };

  return (
    <div className="flex flex-col gap-8 font-sans max-w-4xl">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-serif text-navy uppercase tracking-widest">Category Management</h1>
        <p className="text-gray-500 text-xs tracking-widest uppercase">Organize your product catalog efficiently.</p>
      </div>

      <div className="bg-white p-8 border border-gray-100 shadow-sm rounded-sm">
        <form onSubmit={handleAddCategory} className="flex gap-4">
          <div className="flex-1 flex flex-col gap-2">
            <label className="text-[10px] tracking-widest uppercase font-bold text-gray-500">New Category Name</label>
            <input 
              type="text" 
              placeholder="e.g. Luxury Collection" 
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="w-full p-4 text-xs border border-gray-200 rounded-sm focus:outline-none focus:border-navy bg-white text-black"
            />
          </div>
          <button 
            type="submit" 
            disabled={adding || !newCategory.trim()}
            className="self-end bg-navy text-white px-8 py-4 text-[10px] font-bold tracking-widest uppercase rounded-sm hover:bg-[#0a1532] transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {adding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus size={16} />}
            Add Category
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full py-12 flex justify-center text-gray-300">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
        ) : categories.length === 0 ? (
          <div className="col-span-full py-12 text-center text-gray-400 text-xs tracking-widest uppercase">
            No categories found.
          </div>
        ) : (
          categories.map((cat) => (
            <div key={cat.id} className="bg-white p-6 border border-gray-100 shadow-sm rounded-sm flex justify-between items-center group hover:border-navy transition-colors">
              <span className="text-sm font-medium tracking-wide text-navy">{cat.name}</span>
              <button 
                onClick={() => handleDelete(cat.id, cat.name)}
                className="text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))
        )}
      </div>

      <div className="bg-amber-50 border border-amber-100 p-6 rounded-sm">
        <p className="text-[10px] text-amber-800 tracking-widest uppercase leading-relaxed font-bold">
          Note: Deleting a category here does not remove it from existing products. It only removes it from the management list.
        </p>
      </div>
    </div>
  );
}
