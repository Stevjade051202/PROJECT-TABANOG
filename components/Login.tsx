
import React, { useState, useEffect } from 'react';
import { 
  Loader2,
  Lock,
  Mail,
  ChevronLeft,
  AtSign,
  Chrome,
  Facebook,
  Apple
} from 'lucide-react';
import { backend } from '../lib/backend.ts';
import { UserRole } from '../types.ts';

interface LoginProps {
  onLogin: (role: UserRole) => void;
  initialSetup?: { email: string, otp: string } | null;
}

export const Login: React.FC<LoginProps> = ({ onLogin, initialSetup }) => {
  const [view, setView] = useState<'SELECT' | 'LOGIN' | 'SIGNUP' | 'PENDING'>('SELECT');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupUsername, setSignupUsername] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupRole, setSignupRole] = useState<UserRole>('staff');

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const user = await backend.login(username, password);
      onLogin(user.role as UserRole);
    } catch (err: any) {
      if (err.message === 'ACCOUNT_PENDING_APPROVAL') {
        setError('Account pending admin approval.');
      } else {
        setError(err.message || 'Invalid credentials.');
      }
    } finally { setIsLoading(false); }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      await backend.signup({
        name: signupName,
        email: signupEmail,
        username: signupUsername,
        password: signupPassword,
        role: signupRole
      });
      
      // Step 2 Logic: Alert wait for admin approval
      alert("Registration successful. Wait for admin approval.");
      setView('PENDING');
    } catch (err: any) {
      setError(err.message || 'Signup failed.');
    } finally {
      setIsLoading(false);
    }
  };

  if (view === 'PENDING') {
    return (
      <div className="min-h-screen w-full bg-[#fcfdfe] flex items-center justify-center p-6">
        <div className="w-full max-w-[400px] bg-white rounded-[2rem] shadow-2xl p-12 text-center animate-in zoom-in-95 duration-500">
           <div className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
              <Loader2 className="animate-spin" size={32} />
           </div>
           <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tighter mb-4">Registration Pending</h2>
           <p className="text-sm text-slate-500 font-bold leading-relaxed mb-10">
              Your account has been created. Please wait for an administrator to approve your access request.
           </p>
           <button 
             onClick={() => setView('LOGIN')}
             className="w-full bg-slate-900 text-white font-black py-5 rounded-2xl text-[11px] uppercase tracking-[0.2em] shadow-xl hover:bg-slate-800 transition-all"
           >
             Back to Login
           </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#fcfdfe] flex flex-col md:flex-row font-sans overflow-hidden">
      {/* Illustration & Branding */}
      <div className="flex-1 flex flex-col p-10 md:p-20 lg:p-32 justify-center">
        <div className="max-w-xl animate-in fade-in slide-in-from-left duration-700">
          <h1 className="text-[2.8rem] md:text-[3.5rem] font-bold text-[#2d3748] tracking-tight leading-[1.1] mb-6">
            Turn your phone into a Point of Sale System
          </h1>
          <p className="text-[#4a5568] text-xl font-normal leading-relaxed">
            The tools you need to sell in store, online, and everywhere in between.
          </p>
        </div>
      </div>

      {/* Auth Card */}
      <div className="flex-1 bg-[#fcfdfe] flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-[380px] bg-white rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.06)] p-10 animate-in fade-in zoom-in-95 duration-500">
          
          {view === 'SELECT' && (
            <div className="space-y-8">
              <h2 className="text-center text-[#4a5568] text-[15px] font-medium tracking-tight">Select one to continue</h2>
              <div className="space-y-3">
                <SocialButton icon={<Chrome size={18} className="text-blue-500" />} label="Google" />
                <SocialButton icon={<Facebook size={18} className="text-blue-600" />} label="Facebook" />
                <SocialButton icon={<Apple size={18} className="text-black" />} label="Apple" />
                <SocialButton onClick={() => setView('LOGIN')} icon={<Mail size={18} className="text-gray-400" />} label="Email" />
              </div>
              <div className="pt-4 text-center">
                <button onClick={() => setView('SIGNUP')} className="text-xs font-bold text-emerald-600 hover:text-emerald-700 transition-colors">
                  Don't have an account? Create one
                </button>
              </div>
            </div>
          )}

          {view === 'LOGIN' && (
            <div className="animate-in slide-in-from-right duration-500">
              <button onClick={() => setView('SELECT')} className="flex items-center gap-2 text-gray-400 hover:text-gray-800 text-xs font-bold mb-8 transition-colors"><ChevronLeft size={16} /> Back</button>
              <h2 className="text-lg font-bold text-[#2d3748] mb-8">Log in</h2>
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">Username</label>
                  <div className="relative">
                    <AtSign size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" />
                    <input required value={username} onChange={e => setUsername(e.target.value)} className="w-full bg-[#f8fafc] border border-gray-100 rounded-xl pl-11 pr-4 py-3.5 text-sm font-medium outline-none focus:border-emerald-500 transition-all" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">Password</label>
                  <div className="relative">
                    <Lock size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" />
                    <input required type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-[#f8fafc] border border-gray-100 rounded-xl pl-11 pr-4 py-3.5 text-sm font-medium outline-none focus:border-emerald-500 transition-all" />
                  </div>
                </div>
                {error && <p className={`text-[10px] font-bold text-center mt-2 ${error.includes('pending') ? 'text-blue-500' : 'text-red-500'}`}>{error}</p>}
                <button disabled={isLoading} className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-4 rounded-xl text-sm transition-all shadow-lg shadow-emerald-500/20 mt-6 flex items-center justify-center">
                  {isLoading ? <Loader2 size={18} className="animate-spin" /> : 'Log In'}
                </button>
              </form>
            </div>
          )}

          {view === 'SIGNUP' && (
            <div className="animate-in slide-in-from-right duration-500">
              <button onClick={() => setView('SELECT')} className="flex items-center gap-2 text-gray-400 hover:text-gray-800 text-xs font-bold mb-6 transition-colors"><ChevronLeft size={16} /> Back</button>
              <h2 className="text-lg font-bold text-[#2d3748] mb-6">Create Account</h2>
              <form onSubmit={handleSignupSubmit} className="space-y-4">
                <div className="space-y-1">
                  <input required placeholder="Full Name" value={signupName} onChange={e => setSignupName(e.target.value)} className="w-full bg-[#f8fafc] border border-gray-100 rounded-xl p-3.5 text-sm outline-none focus:border-emerald-500 font-medium" />
                  <input required type="email" placeholder="Email" value={signupEmail} onChange={e => setSignupEmail(e.target.value)} className="w-full bg-[#f8fafc] border border-gray-100 rounded-xl p-3.5 text-sm outline-none focus:border-emerald-500 font-medium" />
                  <input required placeholder="Username" value={signupUsername} onChange={e => setSignupUsername(e.target.value)} className="w-full bg-[#f8fafc] border border-gray-100 rounded-xl p-3.5 text-sm outline-none focus:border-emerald-500 font-medium" />
                  <input required type="password" placeholder="Password" value={signupPassword} onChange={e => setSignupPassword(e.target.value)} className="w-full bg-[#f8fafc] border border-gray-100 rounded-xl p-3.5 text-sm outline-none focus:border-emerald-500 font-medium" />
                </div>
                {error && <p className="text-[10px] text-red-500 font-bold text-center mt-2">{error}</p>}
                <button disabled={isLoading} className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-4 rounded-xl text-sm shadow-lg shadow-emerald-500/20 mt-4">
                  {isLoading ? <Loader2 size={18} className="animate-spin mx-auto" /> : 'Get Started'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const SocialButton: React.FC<{ icon: React.ReactNode, label: string, onClick?: () => void }> = ({ icon, label, onClick }) => (
  <button onClick={onClick} className="w-full py-4 px-6 bg-[#f8fafc] hover:bg-[#f1f5f9] border border-gray-50 rounded-2xl flex items-center transition-all group active:scale-[0.98] shadow-sm">
    <div className="flex-shrink-0">{icon}</div>
    <span className="flex-1 text-center text-sm font-bold text-[#4a5568] tracking-tight">{label}</span>
  </button>
);
