import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Bell, Check, User, LogOut, ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';

export const Header = ({ title }) => {
  const { user, role, logout } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const navigate = useNavigate();

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      const response = await api.notifications.getAll(user);
      const list = Array.isArray(response)
        ? response
        : Array.isArray(response?.notifications)
          ? response.notifications
          : [];
      setNotifications(list);
    } catch (err) {
      console.error('Failed to fetch notifications', err);
      setNotifications([]);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 10000);
    return () => clearInterval(interval);
  }, [user]);

  // Close dropdowns on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfile(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await api.notifications.markRead(id);
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getHeaderTitle = () => {
    const path = window.location.pathname;
    if (path.includes('/admin/dashboard')) return 'Analytical Dashboard';
    if (path.includes('/admin/complaints/')) return 'Ticket Workspace';
    if (path.includes('/admin/complaints')) return 'Complaints Repository';
    if (path.includes('/admin/users')) return 'Users Directory';
    if (path.includes('/admin/staff')) return 'Staff Directory';
    if (path.includes('/admin/categories')) return 'Category Index';
    if (path.includes('/staff/dashboard')) return 'Workstation Overview';
    if (path.includes('/staff/complaints/')) return 'Task Resolution Workspace';
    if (path.includes('/staff/complaints')) return 'Assigned Task List';
    if (path.includes('/dashboard')) return role === 'USER' ? 'User Dashboard' : 'Dashboard';
    if (path.includes('/my-complaints')) return 'My Complaints';
    if (path.includes('/complaints/create')) return 'Submit Complaint';
    if (path.includes('/complaints/')) return 'Complaint Details';
    return title || 'ResolveHub Portal';
  };

  return (
    <header className="h-16 border-b border-slate-200 dark:border-slate-800/80 flex items-center justify-between px-6 bg-white/80 dark:bg-[#0b0f19]/80 backdrop-blur-md sticky top-0 z-30 smooth-transition">
      {/* Title */}
      <div>
        <h2 className="text-lg md:text-xl font-bold font-heading text-slate-800 dark:text-slate-100 tracking-tight">
          {getHeaderTitle()}
        </h2>
      </div>

      {/* Action items */}
      <div className="flex items-center gap-3 md:gap-4">
        {/* Theme Toggle Button */}
        <ThemeToggle />

        {/* Notifications Panel */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 smooth-transition relative cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 h-4.5 w-4.5 rounded-full bg-rose-600 border-2 border-white dark:border-[#0b0f19] flex items-center justify-center text-[9px] font-extrabold text-white">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden z-50 page-fade-in">
              <div className="p-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 flex items-center justify-between">
                <span className="text-xs uppercase font-bold tracking-wider text-slate-700 dark:text-slate-300">
                  Alerts ({unreadCount} unread)
                </span>
                {unreadCount > 0 && (
                  <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold">
                    Click check to mark read
                  </span>
                )}
              </div>
              <div className="max-h-[300px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400 dark:text-slate-500">
                    No notifications available
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={`p-3.5 flex items-start justify-between gap-3 smooth-transition ${
                        notif.read ? 'opacity-60' : 'bg-indigo-50/60 dark:bg-indigo-500/[0.04]'
                      }`}
                    >
                      <div className="space-y-1">
                        <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed">{notif.text}</p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                          {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                      {!notif.read && (
                        <button
                          onClick={() => handleMarkRead(notif.id)}
                          className="p-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 smooth-transition shrink-0 mt-0.5 cursor-pointer"
                          title="Mark as read"
                        >
                          <Check className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Vertical divider */}
        <div className="h-6 w-px bg-slate-200 dark:bg-slate-800" />

        {/* User Profile Info */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setShowProfile(!showProfile)}
            className="flex items-center gap-2.5 p-1 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 border border-transparent hover:border-slate-200 dark:hover:border-slate-800 smooth-transition cursor-pointer"
          >
            <div className="h-8 w-8 rounded-full bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20 dark:border-indigo-500/30 flex items-center justify-center font-bold text-sm uppercase">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="hidden md:block text-left">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-none">{user?.name}</p>
              <span className="text-[9px] font-bold text-slate-500 tracking-wider uppercase mt-1 inline-block">
                {role}
              </span>
            </div>
          </button>

          {/* Profile Dropdown */}
          {showProfile && (
            <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden z-50 page-fade-in">
              <div className="p-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40">
                <p className="text-xs text-slate-500 font-medium leading-none">Signed in as</p>
                <p className="text-xs text-slate-800 dark:text-slate-200 font-semibold truncate mt-1.5">{user?.email}</p>
              </div>
              <div className="p-1.5">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3 py-2 text-left text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-xl smooth-transition cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
