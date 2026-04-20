import React from 'react';
import { NavLink } from 'react-router-dom';
import { Grid, Box, PlusCircle, ClipboardList, MessageSquare, Settings as SettingsIcon } from 'lucide-react';

export default function AdminSidebar() {
  const links = [
    { label: 'Dashboard', path: '/admin/dashboard', icon: <Grid size={18} /> },
    { label: 'Products', path: '/admin/products', icon: <Box size={18} />, exact: true },
    { label: 'Categories', path: '/admin/categories', icon: <PlusCircle size={18} /> },
    { label: 'Add Product', path: '/admin/products/add', icon: <PlusCircle size={18} /> },
    { label: 'Orders', path: '/admin/orders', icon: <ClipboardList size={18} /> },
    { label: 'Reviews', path: '/admin/reviews', icon: <MessageSquare size={18} /> },
    { label: 'Settings', path: '/admin/settings', icon: <SettingsIcon size={18} /> },
  ];

  return (
    <div className="w-60 bg-navy h-full flex flex-col shrink-0">
      <div className="p-6 border-b border-white/10 shrink-0">
        <h1 className="text-white text-xl font-bold font-logo uppercase tracking-widest leading-none">UX Fragrance</h1>
        <p className="text-gray-400 text-[10px] tracking-widest uppercase mt-2">Admin Portal</p>
      </div>

      <nav className="flex-1 flex flex-col pt-6 gap-1 overflow-y-auto">
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            end={link.exact}
            className={({ isActive }) => 
              `flex items-center gap-4 px-6 py-4 text-sm font-medium tracking-wider transition-colors ${
                isActive 
                  ? 'bg-[#1a2f5e] border-l-4 border-white text-white' 
                  : 'text-gray-300 hover:bg-[#1a2f5e] hover:text-white border-l-4 border-transparent'
              }`
            }
          >
            {link.icon}
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="p-6 text-[10px] text-gray-500 tracking-widest border-t border-white/10 shrink-0">
        v1.0
      </div>
    </div>
  );
}
