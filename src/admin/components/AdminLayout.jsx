import React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';
import { useAuth } from '../../context/AuthContext';

export default function AdminLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/admin/login');
  };

  return (
    <div className="flex h-screen bg-[#F5F5F5] overflow-hidden font-sans">
      <AdminSidebar />
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top Bar */}
        <header className="bg-white h-16 shrink-0 border-b border-gray-200 flex items-center justify-between px-8">
           <h2 className="text-navy font-bold text-lg font-serif">Admin Portal</h2>
          <div className="flex items-center gap-6">
            <span className="text-xs text-gray-500">{user?.email}</span>
            <button 
              onClick={handleSignOut} 
              className="text-xs text-red-500 hover:text-red-700 tracking-wider font-semibold uppercase"
            >
              Sign Out
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
