import React from 'react';
import { Menu, User, Calendar, Database, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useMock } from '../services/api';

const Navbar = ({ toggleSidebar }) => {
  const { user } = useAuth();
  
  // Format Date: e.g., Wednesday, Aug 12, 2026
  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <header className="h-16 bg-white border-b border-slate-100 px-6 flex items-center justify-between shrink-0 font-sans">
      {/* Left: Toggler & Welcome */}
      <div className="flex items-center gap-4">
        <button
          onClick={toggleSidebar}
          className="lg:hidden p-2 rounded-xl text-slate-500 hover:text-slate-700 hover:bg-slate-50 focus:outline-none transition-colors"
          aria-label="Toggle sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="hidden sm:block">
          <h2 className="text-sm font-bold text-slate-800">
            Welcome, {user?.name.split(' ')[0]} 👋
          </h2>
          <p className="text-[11px] text-slate-400 font-medium">
            Manage and monitor your complaints easily.
          </p>
        </div>
      </div>

      {/* Right: Sandbox Tag, Calendar, Profile Info */}
      <div className="flex items-center gap-4 sm:gap-6">
        {/* Sandbox Mode Tag */}
        {useMock && (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 font-semibold text-[10px] sm:text-xs">
            <Database className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">Sandbox Mock Mode</span>
            <span className="xs:hidden">Mock</span>
          </div>
        )}

        {!useMock && (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700 font-semibold text-[10px] sm:text-xs">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">Server Connected</span>
            <span className="xs:hidden">Server</span>
          </div>
        )}

        {/* Date Display */}
        <div className="hidden md:flex items-center gap-2 text-slate-500 text-xs font-semibold">
          <Calendar className="w-4 h-4 text-slate-400" />
          <span>{formattedDate}</span>
        </div>

        {/* Profile Card */}
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <span className="block text-xs font-bold text-slate-800 leading-3">{user?.name}</span>
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">{user?.role}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center font-bold text-sm select-none">
            <User className="w-5 h-5 text-slate-500" />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
