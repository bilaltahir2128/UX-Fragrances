import React from 'react';
import { Menu, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import logo from '../assets/logo.jpg';

export default function Header({ onMenuClick, onCartClick }) {
  const { cartCount } = useCart();

  return (
    <header className="bg-navy w-full text-white py-3 md:py-4 px-6 flex items-center justify-between sticky top-0 z-40 shadow-sm border-b border-white/5 relative">
      <div className="flex-1 flex items-center justify-start gap-3 md:gap-6 z-10">
        <button onClick={onMenuClick} className="md:hidden text-white hover:text-gray-300 transition-colors">
          <Menu size={24} strokeWidth={1.5} />
        </button>
        <div className="flex items-center gap-3">
          <Link to="/" className="shrink-0">
            <img src={logo} alt="UX Fragrance Logo" className="h-10 w-10 md:h-12 md:w-12 object-contain rounded-md border border-white/10" />
          </Link>
          <Link to="/" className="flex flex-col justify-center items-center">
            <span className="text-lg md:text-2xl font-logo font-medium tracking-[0.15em] md:tracking-[0.25em] uppercase whitespace-nowrap text-white">
              UX Fragrance
            </span>
            <span className="w-full max-w-[90%] h-[1px] bg-white/60 my-[1px]"></span>
            <span className="text-[8px] md:text-[10px] text-gray-100 font-logo tracking-[0.2em] md:tracking-[0.3em] uppercase whitespace-nowrap pt-[1px]">
              Scents of confidence
            </span>
          </Link>
        </div>
      </div>

      <div className="flex-1 flex justify-end items-center z-10 gap-6">
         <nav className="hidden md:flex gap-8 text-xs font-sans font-medium tracking-[0.2em] uppercase mr-2 whitespace-nowrap">
            <Link to="/" className="hover:text-gray-300 transition-colors">Home</Link>
            <Link to="/collection" className="hover:text-gray-300 transition-colors">Collection</Link>
            <Link to="/about" className="hover:text-gray-300 transition-colors">About Us</Link>
         </nav>
         
         <button onClick={onCartClick} className="relative text-white hover:text-gray-300 flex items-center justify-center transition-transform hover:scale-105 shrink-0">
            <ShoppingBag size={24} strokeWidth={1.5} />
            {cartCount > 0 && (
               <span className="absolute -top-2 -right-2 bg-white text-navy w-5 h-5 rounded-full text-[10px] font-bold font-sans flex items-center justify-center shadow-lg">
                 {cartCount}
               </span>
            )}
         </button>
      </div>
    </header>
  );
}
