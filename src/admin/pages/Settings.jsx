import React, { useState } from 'react';
import supabase from '../../supabase/client';
import { useToast } from '../../context/ToastContext';
import { ShieldAlert } from 'lucide-react';

export default function Settings() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) return showToast('New password must be at least 6 characters', 'error');
    
    setLoading(true);
    
    // 1. Get current user email
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return showToast('Authentication context lost. Please relogin.', 'error');
    }

    // 2. Re-authenticate to verify current password
    const { error: reauthError } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: currentPassword
    });

    if (reauthError) {
      setLoading(false);
      return showToast('Incorrect current password. Verification failed.', 'error');
    }

    // 3. Proceed with update
    const { error: updateError } = await supabase.auth.updateUser({ password: newPassword });
    
    if (updateError) {
       showToast(updateError.message, 'error');
    } else {
       showToast('Administrator key rotated successfully.', 'success');
       setCurrentPassword('');
       setNewPassword('');
    }
    setLoading(false);
  };

  return (
    <div className="flex flex-col gap-6 font-sans max-w-xl">
      <h1 className="text-2xl font-bold font-serif text-navy uppercase tracking-widest">Admin Settings</h1>
      
      <div className="bg-white p-6 md:p-8 rounded-sm shadow-sm border border-gray-100 flex flex-col gap-6">
        <div className="flex items-center gap-4 text-red-500 bg-red-50 p-4 border border-red-100 rounded-sm">
           <ShieldAlert size={24} />
           <p className="text-xs font-bold uppercase tracking-widest">Security Context Module</p>
        </div>
        
        <form onSubmit={handlePasswordUpdate} className="flex flex-col gap-6 border-t border-gray-100 pt-6">
            <div className="flex flex-col gap-2">
              <label className="text-[10px] tracking-widest uppercase font-bold text-gray-500">Current Password</label>
              <input 
                type="password" 
                required 
                value={currentPassword} 
                onChange={e => setCurrentPassword(e.target.value)} 
                className="w-full p-4 text-xs border border-gray-200 rounded-sm focus:outline-none focus:border-navy text-black bg-white" 
                placeholder="Verify current key" 
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[10px] tracking-widest uppercase font-bold text-gray-500">New Password</label>
              <input 
                type="password" 
                required 
                value={newPassword} 
                onChange={e => setNewPassword(e.target.value)} 
                className="w-full p-4 text-xs border border-gray-200 rounded-sm focus:outline-none focus:border-navy text-black bg-white" 
                placeholder="Minimum 6 characters" 
              />
            </div>

            <button 
              type="submit" 
              disabled={loading} 
              className="bg-navy text-white mt-2 py-4 uppercase font-bold text-[10px] tracking-widest flex items-center justify-center hover:bg-[#1a2f5e] transition-colors rounded-sm h-[50px]"
            >
              {loading ? <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div> : 'Confirm Security Rotation'}
            </button>
        </form>
      </div>
    </div>
  );
}
