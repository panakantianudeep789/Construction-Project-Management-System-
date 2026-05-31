import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  HardHat, 
  MapPin, 
  Users, 
  CheckSquare, 
  FileSpreadsheet, 
  Bot, 
  LogOut,
  ChevronRight
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, setIsOpen }) => {
  const { user, logout } = useAuth();

  if (!user) return null;

  const menuItems = [
    {
      name: 'Dashboard',
      path: '/dashboard',
      icon: LayoutDashboard,
      roles: ['Admin', 'Project Manager', 'Employee'],
    },
    {
      name: 'Projects',
      path: '/projects',
      icon: HardHat,
      roles: ['Admin', 'Project Manager', 'Employee'],
    },
    {
      name: 'Sites',
      path: '/sites',
      icon: MapPin,
      roles: ['Admin', 'Project Manager', 'Employee'],
    },
    {
      name: 'Employees',
      path: '/employees',
      icon: Users,
      roles: ['Admin', 'Project Manager', 'Employee'],
    },
    {
      name: 'Tasks',
      path: '/tasks',
      icon: CheckSquare,
      roles: ['Admin', 'Project Manager', 'Employee'],
    },
    {
      name: 'AI Assistant',
      path: '/ai-assistant',
      icon: Bot,
      roles: ['Admin', 'Project Manager'],
    },
    {
      name: 'Reports',
      path: '/reports',
      icon: FileSpreadsheet,
      roles: ['Admin', 'Project Manager'],
    },
  ];

  const allowedItems = menuItems.filter(item => item.roles.includes(user.role));

  return (
    <>
      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm lg:hidden no-print"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Main Sidebar Panel */}
      <aside 
        className={`fixed inset-y-0 left-0 z-40 flex flex-col w-64 bg-slate-900 border-r border-slate-800 text-slate-300 transition-transform duration-300 transform lg:static lg:translate-x-0 no-print ${
          isOpen ? 'translate-x-0' : '-translate-x-0 -translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between h-16 px-6 bg-slate-950 border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-brand-400 to-brand-600 text-white font-bold text-lg">
              🚧
            </span>
            <span className="text-xl font-bold tracking-tight text-white font-serif">
              BuildSync<span className="text-brand-500 font-sans">Pro</span>
            </span>
          </div>
          <button 
            onClick={() => setIsOpen(false)}
            className="p-1 rounded-md text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          >
            <ChevronRight className="w-5 h-5 rotate-180" />
          </button>
        </div>

        {/* User Card */}
        <div className="p-4 mx-4 my-6 bg-slate-950/60 rounded-xl border border-slate-800/80">
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-brand-500/20 text-brand-400 font-bold border border-brand-500/30">
              {user.username.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white leading-tight truncate w-36">
                {user.username}
              </h4>
              <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wider text-brand-500 bg-brand-500/10 px-1.5 py-0.5 rounded">
                {user.role}
              </span>
            </div>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          {allowedItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) =>
                  `flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 group ${
                    isActive
                      ? 'bg-brand-500 text-white font-semibold shadow-md shadow-brand-500/20'
                      : 'hover:bg-slate-800/60 hover:text-white'
                  }`
                }
              >
                <Icon className="w-5 h-5 mr-3 flex-shrink-0" />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Logout Section */}
        <div className="p-4 bg-slate-950/40 border-t border-slate-800/60">
          <button
            onClick={logout}
            className="flex items-center justify-center w-full px-4 py-2.5 text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl border border-red-500/20 transition-all duration-200"
          >
            <LogOut className="w-5 h-5 mr-2" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};
