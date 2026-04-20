import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const announcements = [
  "7 DAYS EASY RETURN POLICY",
  "DELIVERY PKR 200 ALL OVER PAKISTAN",
  "ALLOW TO OPEN BEFORE PAYMENT"
];

export default function AnnouncementBar() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prevIndex) => (prevIndex + 1) % announcements.length);
    }, 4000); 
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-[#F8FAFC] text-navy text-[10px] md:text-[11px] py-2 w-full border-b border-gray-200 text-center overflow-hidden relative h-[36px] flex items-center justify-center z-50">
      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.5 }}
          className="font-sans font-bold uppercase tracking-[0.15em] md:tracking-[0.25em] text-navy absolute w-full px-4"
        >
          {announcements[index]}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
