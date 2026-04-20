import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';

export default function ProductCard({ product, variant = "home", onOrderClick }) {
  const isHome = variant === "home";
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);
  const navigate = useNavigate();

  const handleNavigate = () => navigate('/product/' + product.id);

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product);
    setAdded(true);
    window.dispatchEvent(new CustomEvent('openCart'));
    setTimeout(() => setAdded(false), 1500);
  };
  
  return (
    <div className={`relative bg-white rounded-3xl overflow-hidden hover:-translate-y-3 hover:shadow-2xl transition-all duration-500 border group flex flex-col h-full ${isHome ? 'shadow-[0_10px_40px_-15px_rgba(0,0,0,0.1)] border-transparent' : 'border-gray-100'}`}>
      {/* Badge */}
      {product.badge && (
        <div className={`absolute top-4 left-4 z-10 uppercase text-[9px] tracking-[0.3em] font-semibold px-4 py-1.5 ${isHome ? 'bg-navy text-white' : 'bg-black text-white'}`}>
          {product.badge}
        </div>
      )}

      {/* Product Image */}
      <div 
        onClick={handleNavigate}
        className={`w-full aspect-[4/5] overflow-hidden relative cursor-pointer ${isHome ? 'bg-[#f8f9fa]' : 'bg-[#f4f4f4]'}`}
      >
         <img src={product.image_url} alt={product.name} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
      </div>

      <div className="p-8 flex flex-col flex-1 items-center text-center">
        {!isHome && <span className="text-[9px] text-gray-500 font-semibold uppercase tracking-[0.3em] mb-3 font-sans">{product.type}</span>}
        <h3 onClick={handleNavigate} className="text-2xl font-serif tracking-widest text-black mb-2 cursor-pointer hover:text-gray-600 transition-colors">{product.name}</h3>
        {isHome && <p className="text-[10px] text-gray-500 font-medium uppercase tracking-[0.2em] mb-2 font-sans">{product.type}</p>}
        <p className="text-[11px] text-gray-400 uppercase tracking-widest h-8 font-sans leading-relaxed mb-4">{product.scent_notes}</p>
        <p className="text-lg font-serif italic text-black mb-8 mt-auto">PKR {product.price.toLocaleString()}</p>
        
        <div className="w-full flex flex-col gap-3 mt-auto">
           {isHome ? (
             <>
               <button 
                 onClick={handleAddToCart}
                 className="w-full border border-navy bg-transparent text-navy hover:bg-navy/5 py-4 text-[10px] sm:text-xs font-bold tracking-[0.2em] uppercase transition-all duration-300 rounded-xl"
               >
                 {added ? "Added!" : "Add to Cart"}
               </button>
               <button 
                 onClick={(e) => { e.preventDefault(); e.stopPropagation(); navigate('/collection'); }}
                 className="w-full bg-navy border border-navy text-white rounded-xl py-4 text-[10px] sm:text-xs font-bold tracking-[0.2em] uppercase transition-all duration-300 hover:bg-[#08122a]"
               >
                 Order Now
               </button>
             </>
           ) : (
             <>
               <button 
                 onClick={handleAddToCart}
                 className="w-full border border-black bg-transparent text-black hover:bg-gray-50 py-4 text-[10px] sm:text-xs font-bold tracking-[0.2em] uppercase transition-all duration-300 rounded-xl"
               >
                 {added ? "Added!" : "Add to Cart"}
               </button>
               <button 
                 onClick={(e) => { e.preventDefault(); e.stopPropagation(); navigate('/collection'); }}
                 className="w-full bg-black border border-black text-white rounded-xl hover:bg-gray-900 py-4 text-[10px] sm:text-xs font-bold tracking-[0.2em] uppercase transition-all duration-300"
               >
                 Order Now
               </button>
             </>
           )}
        </div>
      </div>
    </div>
  );
}
