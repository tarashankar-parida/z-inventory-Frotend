
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

const Login: React.FC = () => {
  const { login, register } = useAuth();
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showGooglePopup, setShowGooglePopup] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      if (isLoginMode) {
        await login(email, password);
      } else {
        await register(name, email, password, 'STAFF');
      }
    } catch (err: any) {
      console.error('Login/Register error:', err);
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

  const handleGoogleSignIn = () => {
    setError('Google authentication is not implemented yet. Please use email/password.');
    // TODO: Implement Google OAuth if needed
  };

  const toggleMode = () => {
    setIsLoginMode(!isLoginMode);
    setEmail('');
    setPassword('');
    setName('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 relative overflow-hidden font-sans selection:bg-indigo-100">
      {/* Background Decorative Elements */}
      <div className="absolute top-[-10%] left-[-5%] w-96 h-96 bg-indigo-100 rounded-full blur-3xl opacity-40 animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-5%] w-96 h-96 bg-blue-100 rounded-full blur-3xl opacity-40"></div>

      <div className="relative w-full max-w-md p-6 sm:p-10 animate-in fade-in zoom-in-95 duration-500">
        <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200 border border-slate-100 p-8 sm:p-12">
          
          {/* Branding */}
          <div className="flex flex-col items-center mb-10 text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-indigo-700 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-100 mb-6 transform hover:rotate-3 transition-transform cursor-default">
              <span className="text-3xl font-black italic">Z</span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Z-Inventory Pro</h1>
            <p className="text-slate-500 text-xs mt-2 font-bold uppercase tracking-widest">Authorized Access Only</p>
          </div>

          {/* Tab Switcher */}
          <div className="flex mb-8 bg-slate-50 p-1 rounded-2xl border border-slate-100">
            <button 
              onClick={() => !isLoginMode && toggleMode()}
              className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${isLoginMode ? 'bg-white text-indigo-600 shadow-sm border border-slate-100' : 'text-slate-400 hover:text-slate-600'}`}
            >
              Sign In
            </button>
            <button 
              onClick={() => isLoginMode && toggleMode()}
              className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${!isLoginMode ? 'bg-white text-indigo-600 shadow-sm border border-slate-100' : 'text-slate-400 hover:text-slate-600'}`}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLoginMode && (
              <div className="animate-in slide-in-from-top-2 duration-300">
                <input 
                  type="text" required
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50 outline-none transition-all placeholder:text-slate-400 font-medium text-sm"
                  placeholder="Operator Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            )}
            
            <input 
              type="email" required
              className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50 outline-none transition-all placeholder:text-slate-400 font-medium text-sm"
              placeholder="Corporate Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            
            <input 
              type="password" required
              className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50 outline-none transition-all placeholder:text-slate-400 font-medium text-sm"
              placeholder="Access Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full bg-slate-900 text-white font-black py-4 rounded-2xl hover:bg-slate-800 transition-all flex items-center justify-center gap-3 disabled:opacity-50 shadow-lg shadow-slate-200 mt-2"
            >
              {isLoading && !showGooglePopup ? (
                <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
              ) : (
                <span className="tracking-[0.2em] uppercase text-xs">
                  {isLoginMode ? 'Initialize Session' : 'Create Profile'}
                </span>
              )}
            </button>
          </form>

          {/* Social Divider */}
          <div className="my-8 flex items-center gap-4">
            <div className="flex-1 h-px bg-slate-100"></div>
            <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">or connect via</span>
            <div className="flex-1 h-px bg-slate-100"></div>
          </div>

          {/* Google Login */}
          <button 
            onClick={handleGoogleSignIn}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-3 px-5 py-4 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 hover:border-slate-300 transition-all font-bold text-slate-600 disabled:opacity-50"
          >
            <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-5 h-5" alt="Google" />
            <span className="text-xs uppercase tracking-wider font-black">Google Workspace</span>
          </button>

          {/* Switch to Admin Login */}
          <div className="mt-8 pt-8 border-t border-slate-200 text-center">
            <button
              onClick={() => window.location.href = '/admin'}
              className="text-xs text-slate-500 hover:text-indigo-600 font-medium transition-colors"
            >
              Admin Login →
            </button>
          </div>

          {/* Legal/Footer */}
          <p className="mt-8 text-center text-[9px] text-slate-400 font-bold uppercase tracking-[0.2em] leading-relaxed">
            Security Protocol L7 • Encrypted Pipeline<br />
            &copy; 2024 ZCROM TECHNOLOGIES
          </p>
        </div>
      </div>

      {/* Google Auth Loader Popup */}
      {showGooglePopup && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl p-10 text-center animate-in zoom-in-95 duration-500">
            <div className="relative inline-block mb-6">
              <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-12 h-12" alt="Google" />
              <div className="absolute inset-0 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin -m-2"></div>
            </div>
            <h3 className="text-xl font-black text-slate-900 mb-2">Validating Session</h3>
            <p className="text-sm text-slate-500 mb-8 font-medium">Establishing secure handshake with Google Workspace...</p>
            <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-indigo-600 w-1/3 animate-shimmer"></div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(300%); }
        }
        .animate-shimmer {
          animation: shimmer 1.5s infinite linear;
        }
      `}</style>
    </div>
  );
};

export default Login;
