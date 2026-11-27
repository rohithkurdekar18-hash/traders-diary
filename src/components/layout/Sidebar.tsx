import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  PlusCircle,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAuthStore } from '../../store/authStore';

export const Sidebar: React.FC = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const location = useLocation();
  const { profile } = useAuthStore();

  // Clean, simple, essential navigation items only
  const navItems = [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { label: 'Trade Journal', icon: BookOpen, path: '/journal' },
    { label: 'Add Trade', icon: PlusCircle, path: '/add-trade', highlight: true },
    { label: 'Performance', icon: BarChart3, path: '/analytics' },
    { label: 'Settings', icon: Settings, path: '/settings' },
  ];

  return (
    <aside
      className={cn(
        'relative flex flex-col bg-white/80 backdrop-blur-md border-r border-slate-200/90 transition-all duration-300 select-none z-30 shrink-0 h-screen sticky top-0 shadow-sm',
        isCollapsed ? 'w-20' : 'w-60'
      )}
    >
      {/* Brand Header */}
      <div className="flex items-center justify-between px-4 h-16 border-b border-slate-200/80 bg-white/50">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-blue-600 via-sky-500 to-orange-500 flex items-center justify-center shadow-md shadow-blue-500/20 shrink-0">
            <TrendingUp className="h-5 w-5 text-white" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col">
              <span className="font-extrabold text-sm tracking-wide text-slate-900 flex items-center gap-1">
                TRADER'S DIARY
              </span>
              <span className="text-[10px] text-orange-600 font-semibold tracking-tight">
                SIMPLE & ACCURATE
              </span>
            </div>
          )}
        </div>
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto px-3 py-5 space-y-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={cn(
                'group flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150',
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/25'
                  : item.highlight
                  ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white hover:from-orange-600 hover:to-amber-600 shadow-md shadow-orange-500/20'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80',
                isCollapsed && 'justify-center px-0'
              )}
              title={isCollapsed ? item.label : undefined}
            >
              <Icon className="h-4 w-4 shrink-0 transition-transform group-hover:scale-110" />
              {!isCollapsed && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
        })}
      </div>

      {/* User Footer */}
      <div className="p-3 border-t border-slate-200/80 bg-white/40">
        <NavLink
          to="/settings"
          className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-100/80 transition-colors"
        >
          <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-blue-600 to-orange-500 text-white font-bold flex items-center justify-center text-xs shrink-0 shadow-sm">
            {profile?.display_name ? profile.display_name.charAt(0).toUpperCase() : 'T'}
          </div>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-slate-800 truncate">
                {profile?.display_name || 'My Diary'}
              </p>
              <p className="text-[10px] text-slate-500 truncate">Personal Journal</p>
            </div>
          )}
        </NavLink>
      </div>
    </aside>
  );
};
