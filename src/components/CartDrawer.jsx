import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Minus, Plus, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';

export default function CartDrawer({ isOpen, onClose }) {
  const { cartItems, updateQuantity, removeFromCart, cartTotal } = useCart();
  const navigate = useNavigate();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 z-50 transition-opacity"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 right-0 w-full sm:w-[380px] bg-navy text-white z-50 flex flex-col shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between p-6 border-b border-white/10 shrink-0">
              <h2 className="text-xl font-serif tracking-widest uppercase">Your Cart</h2>
              <button onClick={onClose} className="hover:text-gray-300">
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto w-full p-6">
              {cartItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-4">
                  <ShoppingBag size={48} strokeWidth={1} className="opacity-50" />
                  <p className="tracking-widest uppercase text-sm mb-4 font-sans">Your cart is empty</p>
                  <button 
                    onClick={onClose}
                    className="border border-white text-white px-8 py-3 text-xs tracking-widest uppercase hover:bg-white hover:text-navy transition-colors font-semibold"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-6">
                  {cartItems.map(item => (
                    <div key={item.id} className="flex gap-4 pb-6 border-b border-white/5">
                      <div className="w-[50px] h-[50px] bg-gray-800 shrink-0 object-cover overflow-hidden bg-white/5 flex items-center justify-center">
                         {item.image_url ? (
                           <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                         ) : (
                           <span className="text-[8px] text-gray-400 uppercase tracking-widest">No Img</span>
                         )}
                      </div>
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start">
                            <h3 className="font-bold text-sm tracking-wider uppercase font-serif">{item.name}</h3>
                            <button onClick={() => removeFromCart(item.id)} className="text-red-400 text-[10px] uppercase font-bold hover:text-red-300 tracking-wider p-1">Remove</button>
                          </div>
                          <p className="text-[9px] text-gray-400 tracking-widest uppercase mt-1 font-sans">{item.scentNotes}</p>
                        </div>
                        <div className="flex justify-between items-end mt-4">
                          <div className="flex items-center border border-white/30 rounded-none bg-navy">
                            <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-1.5 hover:bg-white/10 text-white"><Minus size={12} /></button>
                            <span className="text-xs font-sans px-2 w-6 text-center text-white">{item.quantity}</span>
                            <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-1.5 hover:bg-white/10 text-white"><Plus size={12} /></button>
                          </div>
                          <p className="text-sm font-serif italic tracking-wide">PKR {(item.price * item.quantity).toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cartItems.length > 0 && (
              <div className="p-6 bg-navy border-t border-white/10 shrink-0">
                <p className="text-[10px] tracking-[0.2em] uppercase mb-4 font-bold text-gray-400">Order Summary</p>
                <div className="flex justify-between items-center mb-2 text-xs font-light tracking-widest font-sans">
                  <span>Subtotal</span>
                  <span className="font-serif italic">PKR {cartTotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center mb-4 text-xs font-light tracking-widest font-sans">
                  <span>Shipping</span>
                  <span className="text-amber-400 font-bold uppercase text-[10px] font-serif italic tracking-wide">PKR 200</span>
                </div>
                <div className="border-t border-white/10 my-4"></div>
                <div className="flex justify-between items-center mb-6">
                  <span className="text-sm font-bold tracking-widest uppercase text-white">Total</span>
                  <span className="text-xl font-bold font-serif text-white">PKR {(cartTotal + 200).toLocaleString()}</span>
                </div>
                
                <button 
                  onClick={() => { onClose(); navigate('/checkout'); }}
                  className="w-full bg-white text-navy py-4 text-xs font-bold tracking-[0.2em] uppercase hover:bg-gray-200 transition-colors duration-300 rounded-sm"
                >
                  Proceed to Checkout
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
