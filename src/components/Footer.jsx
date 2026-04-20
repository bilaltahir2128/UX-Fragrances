import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Facebook, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#0a1532] text-white py-12 px-6 sm:px-8 font-sans border-t border-white/5 mt-auto">
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8 items-center">
        
        {/* Left: Policy */}
        <div className="flex flex-col md:flex-row gap-6 text-[10px] tracking-widest uppercase text-gray-400 font-bold order-2 md:order-1 items-center md:items-start text-center md:text-left">
          <Link to="#" className="hover:text-white transition-colors">Privacy & Policy</Link>
          <Link to="#" className="hover:text-white transition-colors">Terms & Conditions</Link>
        </div>

        {/* Center: Branding & Lunar AI */}
        <div className="flex flex-col items-center justify-center order-1 md:order-2">
           <h2 className="text-2xl font-serif tracking-[0.2em] font-medium uppercase mb-4">UX Fragrance</h2>
           <p className="text-[9px] text-gray-500 tracking-wider uppercase font-semibold mb-3">© 2025 All Rights Reserved.</p>
           <a href="https://lunarai.agency" target="_blank" rel="noopener noreferrer" className="text-[12px] md:text-[13px] text-amber-500 hover:text-amber-400 tracking-[0.2em] font-black uppercase transition-all hover:scale-110 inline-block drop-shadow-[0_0_10px_rgba(245,158,11,0.3)]">
              Made by Lunar AI
           </a>
        </div>

        {/* Right: Socials */}
        <div className="flex gap-8 justify-center md:justify-end text-gray-400 order-3 md:order-3">
          <a href="#" className="hover:text-white transition-colors"><Instagram size={20} /></a>
          <a href="#" className="hover:text-white transition-colors"><Facebook size={20} /></a>
          <a href="#" className="hover:text-white transition-colors"><Mail size={20} /></a>
        </div>

      </div>
    </footer>
  );
}
