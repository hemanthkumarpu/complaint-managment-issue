import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, Key, Mail, ShieldAlert, Flame } from 'lucide-react';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect to original page or role-specific home page
  const from = location.state?.from?.pathname || '';
  
  const handleLogin = async (e, customEmail = null, customPass = null) => {
    if (e) e.preventDefault();
    setError('');
    setLoading(true);

    const loginEmail = customEmail || email;
    const loginPass = customPass || password;

    try {
      const user = await login(loginEmail, loginPass);
      const role = String(user.role || '').toUpperCase();
      
      // Determine default dashboard based on role
      if (from) {
        navigate(from, { replace: true });
      } else if (role === 'ADMIN') {
        navigate('/admin/dashboard', { replace: true });
      } else if (role === 'STAFF') {
        navigate('/staff/dashboard', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (role) => {
    if (role === 'ADMIN') {
      setEmail('admin@test.com');
      setPassword('admin123');
      handleLogin(null, 'admin@test.com', 'admin123');
    } else if (role === 'STAFF') {
      setEmail('staff@test.com');
      setPassword('staff123');
      handleLogin(null, 'staff@test.com', 'staff123');
    } else if (role === 'USER') {
      setEmail('user@test.com');
      setPassword('user123');
      handleLogin(null, 'user@test.com', 'user123');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#05060e] px-4 relative overflow-hidden">
      {/* Background gradients */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-indigo-500/5 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[350px] h-[350px] rounded-full bg-primary/5 blur-[100px] pointer-events-none" />

      {/* Main card */}
      <div className="max-w-md w-full glass-panel border border-slate-800/80 rounded-2xl p-8 shadow-2xl z-10 page-fade-in space-y-6">
        <div className="flex flex-col items-center text-center">
          <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 mb-3 shadow-[0_0_15px_rgba(99,102,241,0.1)]">
            <Flame className="h-8 w-8 animate-pulse" />
          </div>
          <h2 className="text-2xl font-bold tracking-wide text-slate-100 font-heading">
            Resolve<span className="text-indigo-500">Hub</span> Portal
          </h2>
          <p className="text-xs text-slate-400 mt-1 font-medium">
            Complaint & Issue Management System
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 flex items-start gap-2.5 text-xs text-red-400">
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={(e) => handleLogin(e)} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@test.com"
                className="pl-10 pr-4 py-2.5 w-full bg-slate-900 border border-slate-800 rounded-lg text-sm text-slate-200 placeholder-slate-650 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 smooth-transition"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Password
            </label>
            <div className="relative">
              <Key className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="pl-10 pr-4 py-2.5 w-full bg-slate-900 border border-slate-800 rounded-lg text-sm text-slate-200 placeholder-slate-650 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 smooth-transition"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-slate-100 rounded-lg shadow-lg font-medium text-sm transition duration-150 flex items-center justify-center gap-2 mt-2"
          >
            {loading ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-100 border-t-transparent" />
            ) : (
              <>
                <LogIn className="h-4 w-4" />
                Sign In
              </>
            )}
          </button>
        </form>

        {/* Quick select demo login */}
        <div className="space-y-3 pt-4 border-t border-slate-850">
          <p className="text-[10px] font-bold text-center text-slate-500 uppercase tracking-wider">
            Quick-Select Evaluation Roles
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => handleQuickLogin('ADMIN')}
              className="py-1.5 px-2 bg-indigo-500/10 hover:bg-indigo-500/15 border border-indigo-500/20 hover:border-indigo-500/35 rounded-lg text-[10px] font-bold text-indigo-400 smooth-transition"
            >
              ADMIN
            </button>
            <button
              onClick={() => handleQuickLogin('STAFF')}
              className="py-1.5 px-2 bg-emerald-500/10 hover:bg-emerald-500/15 border border-emerald-500/20 hover:border-emerald-500/35 rounded-lg text-[10px] font-bold text-emerald-400 smooth-transition"
            >
              STAFF
            </button>
            <button
              onClick={() => handleQuickLogin('USER')}
              className="py-1.5 px-2 bg-amber-500/10 hover:bg-amber-500/15 border border-amber-500/20 hover:border-amber-500/35 rounded-lg text-[10px] font-bold text-amber-400 smooth-transition"
            >
              USER
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
