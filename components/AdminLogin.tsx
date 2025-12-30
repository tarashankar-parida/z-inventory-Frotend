import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

const AdminLogin: React.FC = () => {
  const { adminLogin, adminRegister } = useAuth();
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      if (isLoginMode) {
        await adminLogin(email, password);
      } else {
        await adminRegister(name, email, password);
      }
    } catch (err: any) {
      console.error('Admin Login/Register error:', err);
      // Show user-friendly error message
      const errorMessage = err.message || 'Authentication failed';
      setError(errorMessage);
      // If it's a connection error, show additional help
      if (errorMessage.includes('Cannot connect')) {
        console.error('Backend server may not be running. Start it with: cd backend && npm run dev');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLoginMode(!isLoginMode);
    setEmail('');
    setPassword('');
    setName('');
    setError('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-800 relative overflow-hidden font-sans">
      {/* Background Decorative Elements */}
      <div className="absolute top-[-10%] left-[-5%] w-96 h-96 bg-indigo-500 rounded-full blur-3xl opacity-20 animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-5%] w-96 h-96 bg-purple-500 rounded-full blur-3xl opacity-20"></div>

      <div className="relative w-full max-w-md p-6 sm:p-10 animate-in fade-in zoom-in-95 duration-500">
        <div className="bg-white/95 backdrop-blur-sm rounded-[2.5rem] shadow-2xl shadow-purple-500/20 border border-white/20 p-8 sm:p-12">
          
          {/* Branding */}
          <div className="flex flex-col items-center mb-10 text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-500/50 mb-6 transform hover:rotate-3 transition-transform cursor-default">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Admin Portal</h1>
            <p className="text-slate-600 text-xs mt-2 font-bold uppercase tracking-widest">Z-Inventory Pro</p>
            <p className="text-slate-400 text-[10px] mt-1 font-medium">Full System Control Access</p>
          </div>

          {/* Tab Switcher */}
          <div className="flex mb-8 bg-slate-100 p-1 rounded-2xl border border-slate-200">
            <button 
              onClick={() => !isLoginMode && toggleMode()}
              className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${isLoginMode ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Sign In
            </button>
            <button 
              onClick={() => isLoginMode && toggleMode()}
              className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${!isLoginMode ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Create Admin
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm font-medium animate-in slide-in-from-top-2">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLoginMode && (
              <div className="animate-in slide-in-from-top-2 duration-300">
                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">Admin Name</label>
                <input 
                  type="text" 
                  required
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50 outline-none transition-all placeholder:text-slate-400 font-medium text-sm"
                  placeholder="Enter admin full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            )}
            
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">Email Address</label>
              <input 
                type="email" 
                required
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50 outline-none transition-all placeholder:text-slate-400 font-medium text-sm"
                placeholder="admin@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">Password</label>
              <input 
                type="password" 
                required
                minLength={6}
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50 outline-none transition-all placeholder:text-slate-400 font-medium text-sm"
                placeholder="Enter secure password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-black py-4 rounded-2xl hover:from-indigo-700 hover:to-purple-700 transition-all flex items-center justify-center gap-3 disabled:opacity-50 shadow-lg shadow-indigo-500/50 mt-2"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
              ) : (
                <span className="tracking-[0.2em] uppercase text-xs">
                  {isLoginMode ? 'Access Admin Panel' : 'Create Admin Account'}
                </span>
              )}
            </button>
          </form>

          {/* Switch to User Login */}
          <div className="mt-8 pt-8 border-t border-slate-200 text-center">
            <button
              onClick={() => {
                window.history.pushState({}, '', '/');
                window.location.reload();
              }}
              className="text-xs text-slate-500 hover:text-indigo-600 font-medium transition-colors"
            >
              ← Switch to User Login
            </button>
          </div>

          {/* Security Notice */}
          <p className="mt-8 text-center text-[9px] text-slate-400 font-bold uppercase tracking-[0.2em] leading-relaxed">
            Admin Access • System Control Enabled<br />
            &copy; 2024 ZCROM TECHNOLOGIES
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;

