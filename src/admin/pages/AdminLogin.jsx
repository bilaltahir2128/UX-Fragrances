import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Eye, EyeOff } from 'lucide-react';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const { signIn } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { error } = await signIn(email, password);

    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      navigate('/admin/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-4">
      <div className="flex flex-col items-center mb-8 text-center">
        <h1 className="text-3xl md:text-5xl font-logo text-navy font-bold tracking-[0.2em] uppercase mb-2">UX Fragrance</h1>
        <p className="text-gray-400 tracking-widest text-sm uppercase">Admin Portal</p>
      </div>

      <div className="bg-white border border-gray-100 shadow-[0_10px_40px_-15px_rgba(0,0,0,0.1)] rounded-sm p-8 max-w-md w-full">
        <form onSubmit={handleLogin} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label className="text-[10px] uppercase tracking-widest font-bold text-gray-500">Email Address</label>
            <input 
              required 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="border border-gray-200 bg-white text-black p-3 outline-none focus:border-navy transition-colors text-sm" 
            />
          </div>

          <div className="flex flex-col gap-2 relative">
            <label className="text-[10px] uppercase tracking-widest font-bold text-gray-500">Password</label>
            <div className="relative">
              <input 
                required 
                type={showPassword ? "text" : "password"} 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="border border-gray-200 p-3 pr-10 w-full bg-white text-black outline-none focus:border-navy transition-colors text-sm" 
              />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-navy"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && <p className="text-red-500 text-xs text-center font-medium mt-1">{error}</p>}

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-navy text-white mt-4 py-4 rounded-sm hover:bg-[#1a2f5e] transition-colors uppercase tracking-[0.2em] font-bold text-xs flex justify-center items-center h-[52px]"
          >
            {loading ? <div className="w-5 h-5 border-2 border-t-white border-white/30 rounded-full animate-spin"></div> : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}
