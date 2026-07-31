import React, { useState } from 'react';
import { Eye, EyeOff, Check, X ,MapPinIcon } from 'lucide-react';
import API from '../api';
import { useDispatch } from 'react-redux';
import { loginSuccess } from '../redux/AuthSlice';
import forestRoad from '../assets/forest-road.jpg';

export default function AuthModal({ mode, onClose, onSwitchMode }) {
  const dispatch = useDispatch();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Authentication Logic (FIXED)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let token;
      let authResponse;

      if (mode === 'register') {
        // 1. Register the user
        await API.post(`/auth/signup`, {
          name: formData.name,
          email: formData.email,
          password: formData.password
        });
        
        // 2. Auto-login after registration
        authResponse = await API.post(`/auth/login`, {
          email: formData.email,
          password: formData.password
        });
      } else {
        // 1. Standard login
        authResponse = await API.post(`/auth/login`, {
          email: formData.email,
          password: formData.password
        });
      }

      // FIX: Safely extract the token regardless of how the backend names it
      token = authResponse.data?.accessToken || authResponse.data?.token || authResponse.data;

      // FIX: Safety check to prevent the Navbar crash
      if (!token || typeof token !== 'string' || token.includes('undefined')) {
        throw new Error("Invalid token format received from the server.");
      }

      // Save valid token
      localStorage.setItem('token', token);

      // Fetch user profile
      const userRes = await API.get('/users/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });

      dispatch(loginSuccess({
        user: userRes.data,
        token: token
      }));

      onClose();
    } catch (err) {
      console.error("THE EXACT ERROR IS:", err);
      setError(err.response?.data?.message || err.message || 'Authentication failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
      
      {/* Main Modal Container */}
      <div className="relative w-full max-w-4xl bg-[#fdfdfd] rounded-[2rem] shadow-2xl flex flex-col lg:flex-row overflow-hidden min-h-[500px] animate-fade-in-up">
        
        {/* --- LEFT SIDE: FORM --- */}
        <div className="w-full lg:w-[50%] p-6 md:p-8 relative flex flex-col justify-center items-center">
          
          {/* Top Nav (Close & Country) */}
          <div className="absolute top-5 left-5 right-5 flex justify-between items-center w-[calc(100%-2.5rem)]">
            <button
              onClick={onClose}
              className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 transition-colors text-slate-700 flex items-center gap-2 text-sm font-medium"
            >
              <X className="w-4 h-4" />
            </button>
            
          </div>

          {/* Form Content Wrapper */}
          <div className="w-full max-w-[320px] mt-10 lg:mt-0 flex flex-col items-center">
            
            {/* Logo & Title */}
            <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white mb-3 shadow-md">
              <StarIcon className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Join Roam*</h2>
            <p className="text-slate-500 text-xs mt-1 mb-5">This is the start of something good.</p>

            {/* Toggle Switch */}
            <div className="flex bg-slate-100 rounded-full p-1 w-full mb-6 relative">
              <button
                type="button"
                onClick={() => onSwitchMode('register')}
                className={`flex-1 py-1.5 rounded-full text-xs font-semibold transition-all z-10 ${mode === 'register' ? 'text-white bg-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Register
              </button>
              <button
                type="button"
                onClick={() => onSwitchMode('login')}
                className={`flex-1 py-1.5 rounded-full text-xs font-semibold transition-all z-10 ${mode === 'login' ? 'text-white bg-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Login
              </button>
            </div>

  
            <div className="flex items-center w-full mb-5">
              <hr className="flex-1 border-slate-200" />
              <span className="px-3 text-[10px] font-medium text-slate-400">or</span>
              <hr className="flex-1 border-slate-200" />
            </div>

            {/* Error Message */}
            {error && (
              <div className="w-full mb-3 p-2.5 bg-red-50 text-red-600 text-xs rounded-lg text-center">
                {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="w-full space-y-3">
              
              {mode === 'register' && (
                <div className="w-full border border-slate-200 rounded-xl px-3 py-1.5 focus-within:border-slate-400 focus-within:ring-1 focus-within:ring-slate-400 transition-all bg-white">
                  <label className="block text-[9px] font-semibold text-slate-400 uppercase tracking-wide">Username</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full outline-none text-slate-900 font-medium text-xs mt-0.5 bg-transparent"
                    placeholder="John Doe"
                  />
                </div>
              )}

              <div className="w-full border border-slate-200 rounded-xl px-3 py-1.5 focus-within:border-slate-400 focus-within:ring-1 focus-within:ring-slate-400 transition-all bg-white">
                <label className="block text-[9px] font-semibold text-slate-400 uppercase tracking-wide">Email</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full outline-none text-slate-900 font-medium text-xs mt-0.5 bg-transparent"
                  placeholder="john@example.com"
                />
              </div>

              <div className="w-full border border-slate-200 rounded-xl px-3 py-1.5 focus-within:border-slate-400 focus-within:ring-1 focus-within:ring-slate-400 transition-all bg-white flex items-center">
                <div className="flex-1">
                  <label className="block text-[9px] font-semibold text-slate-400 uppercase tracking-wide">Password</label>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full outline-none text-slate-900 font-medium text-xs mt-0.5 bg-transparent tracking-widest placeholder:tracking-normal"
                    placeholder="••••••••"
                  />
                </div>
                {mode === 'register' && formData.password.length > 5 && (
                  <span className="flex items-center gap-1 text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded mr-1.5">
                    Strong <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                )}
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-slate-400 hover:text-slate-600 transition-colors">
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>

              <div className="flex items-center gap-2 pt-1 pb-2">
                <input type="checkbox" id="remember" className="w-3.5 h-3.5 rounded border-slate-300 text-slate-900 focus:ring-slate-900" />
                <label htmlFor="remember" className="text-xs font-medium text-slate-500 cursor-pointer">Remember me</label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl font-semibold text-sm text-white bg-slate-900 hover:bg-slate-800 active:scale-[0.98] transition-all shadow-md shadow-slate-900/20 disabled:opacity-70 flex justify-center items-center bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"
              >
                {loading ? (
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                ) : (
                  'Start your adventure'
                )}
              </button>
            </form>
          </div>
        </div>

        {/* --- RIGHT SIDE: IMAGE --- */}
        <div className="hidden lg:block w-[50%] p-2.5 pl-0">
          <div className="w-full h-full rounded-[1.5rem] overflow-hidden relative shadow-inner">
            <img 
              src={forestRoad}
              alt="Scenic forest road" 
              className="w-full h-full object-cover"
            />
            
            {/* Gradient Overlay for Text */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>

            {/* Top Right Location Pill */}
            <div className="absolute top-5 right-5 bg-white/90 backdrop-blur-sm px-3 py-2 rounded-xl shadow-lg">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 mb-0.5">
                <div className="w-3 h-3 rounded-full bg-emerald-500 flex items-center justify-center text-white"><MapPinIcon className="w-2 h-2" /></div>
                Pacific Rim National Park
              </div>
              <p className="text-[9px] font-semibold text-slate-500 ml-5 uppercase tracking-wider">Vancouver Island, BC</p>
            </div>

            {/* Bottom Text Area */}
            <div className="absolute bottom-8 left-0 right-0 px-8 text-center">
              <h2 className="text-2xl font-semibold text-white mb-2.5 leading-tight drop-shadow-md">
                Your next adventure <br/>starts <span className="font-bold text-emerald-300 bg-emerald-900/40 px-1.5 py-0.5 rounded-md inline-block rotate-[-2deg]">here</span>
              </h2>
              <p className="text-white/80 text-xs max-w-[240px] mx-auto leading-relaxed drop-shadow-md">
                Discover the best luxury suites, villas, and resort rooms for your next vacation.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

// Helper Icons
function StarIcon(props) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>;
}

