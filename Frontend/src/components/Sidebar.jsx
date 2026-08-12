import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  ClipboardList,
  Users,
  ShieldCheck,
  Tags,
  LogOut,
  ChevronLeft,
  ChevronRight,
  LifeBuoy,
  Flame,
  Plus,
} from 'lucide-react';

export const Sidebar = () => {
  const { role, user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Define navigation items based on role
  const adminLinks = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/complaints', label: 'Complaints', icon: ClipboardList },
    { to: '/admin/users', label: 'User Directory', icon: Users },
    { to: '/admin/staff', label: 'Staff Management', icon: ShieldCheck },
    { to: '/admin/categories', label: 'Categories', icon: Tags },
  ];

  const staffLinks = [
    { to: '/staff/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/staff/complaints', label: 'Assigned Work', icon: ClipboardList },
  ];

  const userLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/my-complaints', label: 'My Complaints', icon: ClipboardList },
    { to: '/complaints/create', label: 'Submit Complaint', icon: Plus },
  ];

  const links = role === 'ADMIN' ? adminLinks : role === 'STAFF' ? staffLinks : userLinks;

  return (
    <aside
      className={`glass-panel border-r border-slate-800/60 min-h-screen flex flex-col justify-between smooth-transition shrink-0 z-40 bg-slate-950/80 sticky top-0 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Top Section / Branding */}
      <div>
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-850">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Flame className="h-5 w-5 animate-pulse-slow" />
            </div>
            {!collapsed && (
              <span className="font-heading font-bold text-base tracking-wide text-slate-100 uppercase">
                Resolve<span className="text-indigo-500 font-extrabold">Hub</span>
              </span>
            )}
          </div>
          
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded-md hover:bg-white/5 border border-transparent hover:border-slate-800 text-slate-400 hover:text-slate-200 smooth-transition"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {/* User Card */}
        <div className={`p-4 border-b border-slate-850/60 bg-white/[0.01] overflow-hidden ${collapsed ? 'text-center' : ''}`}>
          {collapsed ? (
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 font-bold text-sm">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 font-bold text-md">
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-200 truncate leading-snug">{user?.name}</p>
                <p className="text-[10px] uppercase font-bold tracking-wider text-indigo-400 mt-0.5">
                  {role === 'ADMIN' ? 'Administrator' : role === 'STAFF' ? 'Field Staff' : 'Regular User'}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Links Navigation */}
        <nav className="p-3 space-y-1.5">
          {links.map((link, idx) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={idx}
                to={link.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium tracking-wide transition-all duration-200 group relative ${
                    isActive
                      ? 'bg-indigo-600/15 text-indigo-400 border-l-[3px] border-indigo-500 pl-[9px]'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border-l-[3px] border-transparent'
                  }`
                }
              >
                <Icon className="h-5 w-5 shrink-0" />
                {!collapsed && <span>{link.label}</span>}
                
                {/* Collapsed Tooltip */}
                {collapsed && (
                  <div className="absolute left-full ml-4 px-2 py-1 bg-slate-900 border border-slate-800 text-slate-200 text-xs font-semibold rounded shadow-xl opacity-0 translate-x-[-10px] pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 smooth-transition z-50">
                    {link.label}
                  </div>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Footer Section */}
      <div className="p-3 border-t border-slate-850">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium tracking-wide text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 smooth-transition"
        >
          <LogOut className="h-5 w-5 shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
