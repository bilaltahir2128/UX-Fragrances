import React, { useState, useEffect } from 'react';
import supabase from '../../supabase/client';
import { dummyProducts } from '../../data/dummyProducts';
import { useToast } from '../../context/ToastContext';
import { Search } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteModal, setDeleteModal] = useState({ open: false, id: null, path: null });
  const { showToast } = useToast();
  const navigate = useNavigate();

  const fetchProducts = async () => {
    setLoading(true);
    const { data: pData, error } = await supabase.from('products').select('*').order('created_at', { ascending: false });
    const { data: rData } = await supabase.from('reviews').select('product_id');

    const combined = [...dummyProducts, ...(pData || [])];

    const mapped = combined.map(p => ({
      ...p,
      reviewCount: rData ? rData.filter(r => r.product_id === p.id).length : 0
    }));
    
    setProducts(mapped);
    if (error) showToast(error.message, 'error');
    setLoading(false);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDeleteConfirm = async () => {
    if (!deleteModal.id) return;
    setLoading(true);
    setDeleteModal({ open: false, id: null, path: null });
    
    if (deleteModal.path) {
      const match = deleteModal.path.match(/product-images\/(.+)$/);
      if (match && match[1]) {
        await supabase.storage.from('product-images').remove([match[1]]);
      }
    }

    const { error } = await supabase.from('products').delete().eq('id', deleteModal.id);
    
    if (error) {
       showToast(error.message, 'error');
    } else {
       setProducts(products.filter(p => p.id !== deleteModal.id));
       showToast('Product deleted successfully', 'success');
    }
    setLoading(false);
  };

  const getCategoryClass = (category) => {
    switch (category.toLowerCase()) {
      case 'men': return 'bg-blue-100 text-blue-700';
      case 'women': return 'bg-pink-100 text-pink-700';
      case 'unisex': return 'bg-purple-100 text-purple-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const filteredProducts = products.filter(p => !searchQuery || p.name.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="flex flex-col gap-6 font-sans relative">
      <div className="flex justify-between items-center">
         <h1 className="text-2xl font-bold font-serif text-navy uppercase tracking-widest">Products</h1>
          <div className="flex gap-4">
            <Link to="/admin/categories" className="border border-navy text-navy px-6 py-3 font-semibold text-[10px] tracking-widest uppercase rounded-sm hover:bg-navy/5 transition-colors">
               Manage Categories
            </Link>
            <Link to="/admin/products/add" className="bg-navy text-white px-6 py-3 font-semibold text-[10px] tracking-widest uppercase rounded-sm hover:bg-[#1a2f5e] transition-colors">
               Add Product
            </Link>
          </div>
      </div>

      <div className="bg-white p-4 rounded-sm shadow-sm border border-gray-100">
        <div className="relative w-full">
           <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
           <input 
             type="text" 
             placeholder="Search products by name..." 
             value={searchQuery}
             onChange={(e) => setSearchQuery(e.target.value)}
             className="w-full pl-9 pr-4 py-2 text-xs border border-gray-200 rounded-sm focus:outline-none focus:border-navy text-black bg-white"
           />
        </div>
      </div>

      {loading && !deleteModal.open ? (
        <div className="flex h-64 items-center justify-center"><div className="w-8 h-8 border-4 border-navy border-t-transparent rounded-full animate-spin"></div></div>
      ) : (
        <div className="bg-white shadow-sm border border-gray-100 overflow-hidden text-black rounded-sm">
           <div className="overflow-x-auto">
             <table className="w-full text-left border-collapse">
               <thead>
                 <tr className="bg-gray-50 border-b border-gray-100 text-[10px] uppercase tracking-widest text-gray-500 font-bold">
                   <th className="p-4 py-3">Image</th>
                   <th className="p-4 py-3">Name</th>
                   <th className="p-4 py-3">Category</th>
                   <th className="p-4 py-3">Type</th>
                   <th className="p-4 py-3">Price</th>
                   <th className="p-4 py-3 text-center">Reviews</th>
                   <th className="p-4 py-3">Badge</th>
                   <th className="p-4 py-3 text-right">Actions</th>
                 </tr>
               </thead>
               <tbody>
                 {filteredProducts.length === 0 ? (
                   <tr><td colSpan="7" className="p-8 text-center text-gray-400 text-xs uppercase tracking-widest">No products found</td></tr>
                 ) : filteredProducts.map(product => (
                   <tr key={product.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors text-xs font-medium">
                     <td className="p-4">
                        <div className="w-12 h-12 bg-gray-100 border border-gray-200 rounded-sm overflow-hidden flex items-center justify-center text-gray-400">
                           {product.image_url ? <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" /> : "Img"}
                        </div>
                     </td>
                     <td className="p-4 font-bold text-sm tracking-wider font-serif">{product.name}</td>
                     <td className="p-4">
                       <span className={`px-3 py-1 rounded-full text-[9px] font-bold tracking-widest uppercase ${getCategoryClass(product.category)}`}>
                         {product.category}
                       </span>
                     </td>
                     <td className="p-4 text-gray-500 tracking-wider text-[10px] uppercase">{product.type}</td>
                     <td className="p-4 font-bold text-navy font-serif tracking-widest">PKR {product.price?.toLocaleString()}</td>
                     <td className="p-4 text-center">
                       <Link to={`/product/${product.id}`} className="inline-block px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-[10px] font-bold hover:bg-navy hover:text-white transition-colors cursor-pointer tracking-widest">
                         {product.reviewCount || 0}
                       </Link>
                     </td>
                     <td className="p-4 text-gray-500 text-[10px] tracking-widest uppercase">{product.badge || '-'}</td>
                     <td className="p-4 text-right">
                       <div className="flex justify-end gap-2">
                          <button onClick={() => navigate(`/admin/products/edit/${product.id}`)} className="px-4 py-2 border border-navy text-navy hover:bg-navy hover:text-white transition-colors rounded-sm uppercase tracking-widest text-[9px] font-bold">Edit</button>
                          <button onClick={() => setDeleteModal({ open: true, id: product.id, path: product.image_url })} className="px-4 py-2 border border-red-500 text-red-500 hover:bg-red-500 hover:text-white transition-colors rounded-sm uppercase tracking-widest text-[9px] font-bold">Delete</button>
                       </div>
                     </td>
                   </tr>
                 ))}
               </tbody>
             </table>
           </div>
        </div>
      )}

      {deleteModal.open && (
         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white p-8 rounded-sm shadow-xl max-w-sm w-full font-sans border border-gray-200">
               <h3 className="text-xl font-bold font-serif text-navy uppercase tracking-widest mb-4">Confirm Deletion</h3>
               <p className="text-gray-500 mb-8 text-xs tracking-wider leading-relaxed">Are you sure you want to delete this product? This action removes all records and cannot be undone.</p>
               <div className="flex gap-4 justify-end">
                  <button onClick={() => setDeleteModal({ open: false, id: null, path: null })} className="px-6 py-3 border border-gray-300 text-black uppercase text-[10px] font-bold tracking-widest rounded-sm hover:bg-gray-50 transition-colors">Cancel</button>
                  <button onClick={handleDeleteConfirm} className="px-6 py-3 bg-red-600 text-white uppercase text-[10px] font-bold tracking-widest rounded-sm hover:bg-red-700 transition-colors">Delete</button>
               </div>
            </div>
         </div>
      )}
    </div>
  );
}
