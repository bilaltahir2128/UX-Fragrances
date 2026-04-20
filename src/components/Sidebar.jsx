import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const links = [
  { label: 'Home', path: '/', state: null },
  { label: 'Collection', path: '/collection', state: null },
  { label: 'About Us', path: '/about', state: null },
];

export default function Sidebar({ isOpen, onClose }) {
  const navigate = useNavigate();

  const handleLinkClick = (link) => {
    navigate(link.path, { state: link.state });
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 bg-black/60 z-50"
            onClick={onClose}
          />
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 left-0 w-[260px] bg-navy z-50 flex flex-col items-start px-8 py-10 shadow-2xl"
          >
            <button onClick={onClose} className="text-white hover:text-gray-300 self-end mb-12">
              <X size={28} />
            </button>
            <nav className="flex flex-col gap-8 w-full mt-4">
              {links.map((link) => (
                <button
                  key={link.label}
                  onClick={() => handleLinkClick(link)}
                  className="text-white text-xl md:text-2xl font-serif tracking-[0.15em] hover:text-gray-400 transition-colors w-full pb-4 border-b border-white/5 text-left capitalize"
                >
                  {link.label}
                </button>
              ))}
            </nav>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
