import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import supabase from '../supabase/client';
import { dummyProducts } from '../data/dummyProducts';
import ProductCard from '../components/ProductCard';
import { motion } from 'framer-motion';

export default function Collection({ onOrderClick }) {
  const location = useLocation();
  const [activeFilter, setActiveFilter] = useState('all');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    if (location.state?.filter) {
      setActiveFilter(location.state.filter);
    }
  }, [location.state]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      // Fetch Products
      const { data: pData } = await supabase.from('products').select('*');
      const allProducts = [...dummyProducts, ...(pData || [])];
      setProducts(allProducts);

      // Fetch Categories
      const { data: cData, error: cError } = await supabase.from('categories').select('name').order('name');
      if (!cError && cData) {
        setCategories(cData.map(c => c.name));
      } else {
        const unique = [...new Set(allProducts.map(p => p.category).filter(Boolean))];
        setCategories(unique);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  const filters = React.useMemo(() => {
    const base = [{ id: 'all', label: 'All' }];
    const dynamic = categories.map(cat => ({ id: cat.toLowerCase(), label: cat }));
    return [...base, ...dynamic, { id: 'best_selling', label: 'Best Selling' }];
  }, [categories]);

  const filteredProducts = React.useMemo(() => {
    let result = [...products];
    if (activeFilter === 'all') {
      // already assigned
    } else if (activeFilter === 'best_selling') {
      result = result.sort((a, b) => b.price - a.price);
    } else {
      result = result.filter(p => p.category?.toLowerCase() === activeFilter.toLowerCase());
    }
    
    if (activeFilter !== 'best_selling') {
       result.sort((a, b) => a.name.localeCompare(b.name));
    }
    return result;
  }, [activeFilter, products]);

  return (
    <div className="w-full bg-white min-h-screen pt-12 pb-24 px-6 md:px-12 lg:px-24 font-sans text-black">
      <div className="text-center mb-16 mt-8">
        <h1 className="text-5xl md:text-7xl font-serif uppercase mb-6 text-black">Our Collection</h1>
        <p className="text-gray-500 tracking-widest uppercase text-xs font-semibold">Discover your signature scent</p>
      </div>

      <div className="flex flex-wrap justify-center gap-4 mb-20">
        {filters.map(f => (
          <button
            key={f.id}
            onClick={() => setActiveFilter(f.id)}
            className={`px-6 py-2 text-xs tracking-[0.2em] uppercase rounded-full border transition-all duration-300
              ${activeFilter === f.id ? 'bg-black text-white border-black' : 'bg-transparent text-black border-black hover:bg-gray-100'}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-32 gap-4">
           <div className="w-12 h-12 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
           <p className="text-[10px] tracking-[0.3em] font-bold uppercase text-gray-400">Loading Collection...</p>
        </div>
      ) : (
        <>
          <motion.div 
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {filteredProducts.map(product => (
              <motion.div
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.4 }}
                key={product.id}
              >
                <ProductCard product={product} variant="collection" onOrderClick={onOrderClick} />
              </motion.div>
            ))}
          </motion.div>
          
          {filteredProducts.length === 0 && (
            <div className="text-center py-24 text-gray-400 tracking-widest uppercase">No products found.</div>
          )}
        </>
      )}
    </div>
  );
}
