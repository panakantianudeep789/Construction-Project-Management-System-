import React, { useState, useRef, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useNotifications } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { 
  Sun, 
  Moon, 
  Bell, 
  Menu, 
  CheckCheck,
  Calendar,
  CheckSquare,
  AlertTriangle,
  Info
} from 'lucide-react';

interface NavbarProps {
  onMenuClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onMenuClick }) => {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click-outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'Deadline': return <Calendar className="w-4 h-4 text-red-500" />;
      case 'Task': return <CheckSquare className="w-4 h-4 text-orange-500" />;
      case 'Project': return <AlertTriangle className="w-4 h-4 text-blue-500" />;
      default: return <Info className="w-4 h-4 text-slate-500" />;
    }
  };

  const getNotificationBg = (type: string) => {
    switch (type) {
      case 'Deadline': return 'bg-red-500/10 border-red-500/20';
      case 'Task': return 'bg-orange-500/10 border-orange-500/20';
      case 'Project': return 'bg-blue-500/10 border-blue-500/20';
      default: return 'bg-slate-500/10 border-slate-500/20';
    }
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-6 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shadow-sm no-print">
      {/* Left: Mobile Trigger & Search */}
      <div className="flex items-center space-x-4">
        <button
          onClick={onMenuClick}
          className="p-1 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
        >
          <Menu className="w-6 h-6" />
        </button>
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-white md:text-xl">
            Apex Command Console
          </h2>
          <p className="hidden text-xs text-slate-400 dark:text-slate-500 md:block">
            BuildSync Pro Construction Control Center
          </p>
        </div>
      </div>

      {/* Right: Theme Toggler, Notifications Bell, User Role Profile */}
      <div className="flex items-center space-x-4">
        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title="Toggle Light/Dark Mode"
        >
          {theme === 'light' ? <Moon className="w-5 h-5 text-slate-600" /> : <Sun className="w-5 h-5 text-amber-400" />}
        </button>

        {/* Notifications Dropdown Container */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="relative p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-0 right-0 flex items-center justify-center w-5 h-5 text-[10px] font-bold text-white bg-brand-500 border-2 border-white dark:border-slate-900 rounded-full animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Dropdown Panel */}
          {dropdownOpen && (
            <div className="absolute right-0 mt-3 w-80 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-3 duration-200">
              {/* Dropdown Header */}
              <div className="flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800">
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Alert Messages
                </span>
                {unreadCount > 0 && (
                  <button
                    onClick={() => {
                      markAllAsRead();
                    }}
                    className="flex items-center text-xs font-semibold text-brand-500 hover:text-brand-600 space-x-1"
                  >
                    <CheckCheck className="w-4 h-4" />
                    <span>Clear All</span>
                  </button>
                )}
              </div>

              {/* Notification list */}
              <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-700">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-slate-400 dark:text-slate-500">
                    <p className="text-sm">No new alert messages.</p>
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => markAsRead(n.id)}
                      className={`p-4 transition-colors cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 ${
                        !n.isRead ? 'bg-slate-50/60 dark:bg-slate-800/40 font-medium' : ''
                      }`}
                    >
                      <div className="flex items-start space-x-3">
                        <div className={`p-1.5 rounded-lg border ${getNotificationBg(n.type)}`}>
                          {getNotificationIcon(n.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                              {n.title}
                            </span>
                            <span className="text-[10px] text-slate-400 dark:text-slate-500">
                              {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                            {n.message}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Account Capsule */}
        <div className="hidden border-l border-slate-200 dark:border-slate-800 pl-4 md:flex md:items-center md:space-x-3">
          <div className="flex flex-col text-right">
            <span className="text-sm font-semibold text-slate-800 dark:text-white leading-tight">
              {user ? user.username : 'User'}
            </span>
            <span className="text-[10px] font-bold tracking-wide uppercase text-slate-400 dark:text-slate-500">
              {user ? user.role : 'Guest'}
            </span>
          </div>
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold border border-slate-200 dark:border-slate-700">
            {user ? user.username[0].toUpperCase() : 'U'}
          </div>
        </div>
      </div>
    </header>
  );
};
