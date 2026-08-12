import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Flame, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const UserPlaceholder = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#05060e] px-4">
      <div className="max-w-md w-full glass-panel border border-slate-800 rounded-xl p-8 text-center shadow-2xl space-y-6 page-fade-in">
        <div className="mx-auto p-3.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 w-fit animate-pulse">
          <Flame className="h-8 w-8" />
        </div>
        
        <div className="space-y-2">
          <h2 className="text-xl font-bold font-heading text-slate-100">User Space Placeholder</h2>
          <p className="text-sm text-slate-400 leading-relaxed">
            Welcome, <span className="font-semibold text-slate-200">{user?.name}</span>!
          </p>
          <p className="text-xs text-slate-500 leading-relaxed">
            This workspace represents the regular USER view. To avoid conflicts, this space has been left untouched for Teammate 2's implementation.
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-rose-900/40 hover:bg-rose-900/60 text-rose-200 border border-rose-800/40 rounded-lg text-sm font-semibold smooth-transition"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );
};

export default UserPlaceholder;
