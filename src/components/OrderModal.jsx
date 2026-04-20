import React, { useState } from 'react';
import { X, Minus, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import supabase from '../supabase/client';

export default function OrderModal({ isOpen, onClose, product, mode = "single" }) {
  const [quantity, setQuantity] = useState(1);
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { cartItems, cartTotal, clearCart } = useCart();
  
  const [formData, setFormData] = useState({
    full_name: '', city: '', phone: '', street_address: '', complete_address: '', nearby_landmark: ''
  });

  if (!isOpen) return null;

  const isCartMode = mode === "cart";

  const handleOrder = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Prepare identical order objects for each item
    const payloads = [];

    if (isCartMode) {
       cartItems.forEach(item => {
         payloads.push({
           ...formData,
           product_name: item.name,
           product_price: item.price,
           quantity: item.quantity,
           total_price: item.price * item.quantity,
           status: 'pending'
         });
       });
    } else {
       payloads.push({
         ...formData,
         product_name: product.name,
         product_price: product.price,
         quantity: quantity,
         total_price: product.price * quantity,
         status: 'pending'
       });
    }

    const { error } = await supabase.from('orders').insert(payloads);

    if (!error) {
       setSuccess(true);
       if (isCartMode) clearCart();
       setTimeout(() => {
          setSuccess(false);
          setIsSubmitting(false);
          setFormData({
            full_name: '', city: '', phone: '', street_address: '', complete_address: '', nearby_landmark: ''
          });
          setQuantity(1);
          onClose();
       }, 2000);
    } else {
       console.error("Order submission failed:", error.message);
       setIsSubmitting(false);
    }
  };

  const increment = () => setQuantity(q => Math.min(10, q + 1));
  const decrement = () => setQuantity(q => Math.max(1, q - 1));

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            className="bg-navy w-full max-w-md max-h-[90vh] overflow-y-auto rounded-md relative z-10 p-6 md:p-8 border border-white/20 shadow-2xl sidebar-scroll"
          >
            <button onClick={onClose} className="absolute right-6 top-6 text-white hover:text-gray-300">
              <X size={24} />
            </button>
            <h2 className="text-2xl text-white font-semibold tracking-widest uppercase text-center mb-8 border-b border-white/10 pb-4 font-serif">Place Your Order</h2>
            
            {success ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-12 text-center text-white">
                <p className="text-lg tracking-wider font-light">Your order has been conditionally placed.</p>
                <p className="text-sm text-gray-400 mt-2">We will contact you shortly.</p>
              </motion.div>
            ) : (
              <form onSubmit={handleOrder} className="flex flex-col gap-5 text-white">
                {/* Summary Section */}
                {!isCartMode && product ? (
                  <div className="bg-white/5 p-4 mb-2 border border-white/10 rounded-sm">
                    <p className="text-[10px] tracking-widest uppercase text-gray-400 font-bold mb-2">Ordering:</p>
                    <p className="text-lg font-serif tracking-widest text-white uppercase">{product.name} <span className="text-xs font-sans font-bold">x{quantity}</span></p>
                    <p className="text-xs text-white/70 mt-1 italic font-serif">Total: PKR {(product.price * quantity).toLocaleString()}</p>
                  </div>
                ) : isCartMode && cartItems.length > 0 ? (
                  <div className="bg-white/5 p-4 mb-2 border border-white/10 max-h-[160px] overflow-y-auto sidebar-scroll rounded-sm">
                    <p className="text-[10px] text-gray-400 uppercase tracking-widest mb-4 font-bold">Cart Summary:</p>
                    {cartItems.map(item => (
                       <div key={item.id} className="flex justify-between items-center mb-3 pb-2 border-b border-white/5 last:border-0 last:pb-0 last:mb-0">
                         <div className="flex flex-col">
                           <span className="text-sm font-serif tracking-widest uppercase">{item.name}</span>
                           <span className="text-[10px] text-gray-400 tracking-widest">QTY: {item.quantity}</span>
                         </div>
                         <span className="text-xs font-serif italic text-white/80">PKR {(item.price * item.quantity).toLocaleString()}</span>
                       </div>
                    ))}
                    <div className="mt-4 pt-3 border-t border-white/20 flex justify-between items-center text-sm">
                       <span className="tracking-widest uppercase font-bold text-white text-[10px]">Total Baseline</span>
                       <span className="font-serif italic text-base text-white font-bold">PKR {cartTotal.toLocaleString()}</span>
                    </div>
                  </div>
                ) : null}
                
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] uppercase font-bold tracking-widest text-gray-400">Full Name</label>
                  <input required type="text" value={formData.full_name} onChange={e => setFormData({...formData, full_name: e.target.value})} className="bg-[#122146] border border-white/10 p-3 text-sm text-white focus:outline-none focus:border-white transition-colors rounded-sm" />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold tracking-widest uppercase text-gray-400">City</label>
                    <input required type="text" value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} className="bg-[#122146] border border-white/10 p-3 text-sm text-white focus:outline-none focus:border-white transition-colors rounded-sm" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold tracking-widest uppercase text-gray-400">Phone</label>
                    <input required type="tel" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="bg-[#122146] border border-white/10 p-3 text-sm text-white focus:outline-none focus:border-white transition-colors rounded-sm" />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-bold tracking-widest uppercase text-gray-400">House / Street No</label>
                  <input required type="text" value={formData.street_address} onChange={e => setFormData({...formData, street_address: e.target.value})} className="bg-[#122146] border border-white/10 p-3 text-sm text-white focus:outline-none focus:border-white transition-colors rounded-sm" />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-bold tracking-widest uppercase text-gray-400">Complete Address</label>
                  <textarea required rows="2" value={formData.complete_address} onChange={e => setFormData({...formData, complete_address: e.target.value})} className="bg-[#122146] border border-white/10 p-3 text-sm text-white focus:outline-none focus:border-white transition-colors resize-none rounded-sm"></textarea>
                </div>
                
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-bold tracking-widest uppercase text-gray-400">Nearby Landmark</label>
                  <input required type="text" value={formData.nearby_landmark} onChange={e => setFormData({...formData, nearby_landmark: e.target.value})} className="bg-[#122146] border border-white/10 p-3 text-sm text-white focus:outline-none focus:border-white transition-colors rounded-sm" />
                </div>

                {!isCartMode && (
                  <div className="flex flex-col gap-2 mt-2">
                    <label className="text-[10px] font-bold tracking-widest uppercase text-gray-400">Quantity</label>
                    <div className="flex items-center w-full bg-[#122146] border border-white/10 rounded-sm overflow-hidden">
                      <button type="button" onClick={decrement} className="p-3 text-white/50 hover:text-white hover:bg-white/5 transition-colors w-12 flex justify-center"><Minus size={18} /></button>
                      <div className="flex-1 text-center text-sm font-bold tracking-widest">{quantity}</div>
                      <button type="button" onClick={increment} className="p-3 text-white/50 hover:text-white hover:bg-white/5 transition-colors w-12 flex justify-center"><Plus size={18} /></button>
                    </div>
                  </div>
                )}

                <button disabled={isSubmitting} type="submit" className="mt-8 bg-white text-navy py-4 text-xs font-bold tracking-[0.2em] rounded-sm uppercase hover:bg-gray-200 transition-colors duration-300 flex justify-center items-center h-[50px]">
                  {isSubmitting ? <div className="w-5 h-5 border-2 border-t-navy border-navy/20 rounded-full animate-spin"></div> : "Confirm Order"}
                </button>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
