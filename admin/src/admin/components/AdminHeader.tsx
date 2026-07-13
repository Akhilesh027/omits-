import React, { useState, useEffect, useRef } from 'react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { notificationsService } from '../services/notifications.service';
import type { MockNotification } from '../types/admin.types';
import { 
  Bell, 
  Menu, 
  Search, 
  LogOut, 
  Sun, 
  Moon, 
  CheckCheck
} from 'lucide-react';

interface AdminHeaderProps {
  onMenuToggle: () => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  onMenuToggle,
  darkMode,
  setDarkMode,
}) => {
  const { user, logout } = useAdminAuth();
  const [notifications, setNotifications] = useState<MockNotification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  
  const notificationsRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = () => {
    setNotifications(notificationsService.getNotifications());
  };

  useEffect(() => {
    fetchNotifications();
    // Poll notifications every 5 seconds for simulation
    const interval = setInterval(fetchNotifications, 5000);
    return () => clearInterval(interval);
  }, []);

  // Click outside to close menus
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notificationsRef.current && !notificationsRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkAsRead = (id: string) => {
    notificationsService.markAsRead(id);
    fetchNotifications();
  };

  const handleMarkAllAsRead = () => {
    notificationsService.markAllAsRead();
    fetchNotifications();
  };

  return (
    <header className="sticky top-0 z-20 flex h-[72px] w-full items-center justify-between border-b border-slate-200 bg-white/80 dark:bg-slate-900/80 px-6 backdrop-blur-md dark:border-slate-800 transition-colors">
      <div className="flex items-center gap-4">
        {/* Mobile Menu Toggle Button */}
        <button
          onClick={onMenuToggle}
          className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 lg:hidden dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors"
        >
          <Menu size={20} />
        </button>

        {/* Global Search Bar (Simulated) */}
        <div className="relative hidden sm:block">
          <Search size={18} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search files, listings, stores..."
            className="w-64 md:w-80 rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-800 outline-none focus:border-brand-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-brand-500 transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Dark Mode Switcher */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="rounded-xl p-2.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
        >
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Notifications Dropdown */}
        <div className="relative" ref={notificationsRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative rounded-xl p-2.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white shadow-sm ring-2 ring-white dark:ring-slate-900 animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-3.5 w-80 md:w-96 origin-top-right rounded-2xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-800 dark:bg-slate-900 animate-fade-in card-shadow">
              <div className="flex items-center justify-between px-3 py-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <span className="font-bold text-slate-900 dark:text-white">Admin Alerts</span>
                {unreadCount > 0 && (
                  <button 
                    onClick={handleMarkAllAsRead}
                    className="text-xs text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1 font-semibold"
                  >
                    <CheckCheck size={14} /> Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto py-1 mt-2">
                {notifications.length === 0 ? (
                  <div className="py-6 text-center text-sm text-slate-400">
                    No new alerts
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => handleMarkAsRead(n.id)}
                      className={`flex flex-col gap-1 rounded-xl p-3 text-left transition-colors cursor-pointer ${
                        n.read 
                          ? 'hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-600 dark:text-slate-400' 
                          : 'bg-brand-50/50 dark:bg-brand-950/20 text-slate-900 dark:text-slate-200 hover:bg-brand-50 dark:hover:bg-brand-950/30'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm flex items-center gap-2">
                          {!n.read && <span className="h-1.5 w-1.5 rounded-full bg-brand-500 shrink-0" />}
                          {n.title}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed truncate">{n.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Menu Dropdown */}
        {user && (
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center gap-2.5 rounded-xl p-1 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <img
                src={user.avatarUrl}
                alt={user.name}
                className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 dark:border-slate-800"
              />
              <div className="hidden md:block text-left pr-2">
                <p className="text-sm font-semibold text-slate-850 dark:text-white leading-none mb-0.5">{user.name}</p>
                <p className="text-[11px] text-slate-400 capitalize">{user.role.replace('_', ' ')}</p>
              </div>
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 mt-3.5 w-56 origin-top-right rounded-2xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-800 dark:bg-slate-900 animate-fade-in card-shadow">
                <div className="px-3.5 py-2.5 border-b border-slate-100 dark:border-slate-800 text-left">
                  <p className="text-sm font-bold text-slate-900 dark:text-white leading-none mb-1">{user.name}</p>
                  <p className="text-xs text-slate-400 truncate">{user.email}</p>
                </div>
                <div className="py-1.5 space-y-0.5">
                  <button
                    onClick={logout}
                    className="flex w-full items-center gap-3.5 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors"
                  >
                    <LogOut size={16} /> Logout Session
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};
export default AdminHeader;
