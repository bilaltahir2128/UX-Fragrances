import React from 'react';
import { ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { motion, AnimatePresence } from 'framer-motion';

export default function FloatingCart({ onOpen }) {
  const { cartCount } = useCart();

  return (
    <AnimatePresence>
      {cartCount > 0 && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8, y: 50 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 50 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onOpen}
          className="fixed bottom-8 right-8 z-50 bg-navy text-white p-5 rounded-full shadow-2xl shadow-navy/40 flex items-center justify-center group outline-none"
        >
          <div className="relative">
            <ShoppingBag size={24} className="group-hover:opacity-80 transition-opacity" />
            <span className="absolute -top-3 -right-3 bg-amber-400 text-navy text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full shadow-md border-2 border-navy">
              {cartCount}
            </span>
          </div>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
