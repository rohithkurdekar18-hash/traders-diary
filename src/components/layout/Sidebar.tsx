import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  PlusCircle,
  BarChart3,
  PieChart,
  ShieldAlert,
  Compass,
  Brain,
  Eye,
  Calendar,
  Target,
  FileText,
  FileSpreadsheet,
  Bot,
  TestTubes,
  Wallet,
  Settings,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAuthStore } from '../../store/authStore';

interface NavItem {
  label: string;
  icon: any;
  path: string;
  highlight?: boolean;
  badge?: string;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

export const Sidebar: React.FC = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const location = useLocation();
  const { profile } = useAuthStore();

  const navSections: NavSection[] = [
    {
      title: 'OVERVIEW',
      items: [
        { label: 'Dashboard', icon: LayoutDashboard, path: '/' },
        { label: 'Trade Journal', icon: BookOpen, path: '/journal' },
        { label: 'Add Trade', icon: PlusCircle, path: '/add-trade', highlight: true },
        { label: 'Analytics', icon: BarChart3, path: '/analytics' },
        { label: 'Portfolio', icon: PieChart, path: '/portfolio' },
      ],
    },
    {
      title: 'TRADING TOOLS',
      items: [
        { label: 'Risk Management', icon: ShieldAlert, path: '/risk' },
        { label: 'Strategy Library', icon: Compass, path: '/strategies' },
        { label: 'Psychology Journal', icon: Brain, path: '/psychology' },
        { label: 'Watchlist & Levels', icon: Eye, path: '/watchlist' },
        { label: 'Trading Calendar', icon: Calendar, path: '/calendar' },
        { label: 'Goals & Discipline', icon: Target, path: '/goals' },
      ],
    },
    {
      title: 'REPORTS & DATA',
      items: [
        { label: 'Performance Reports', icon: FileText, path: '/reports' },
        { label: 'Import & Export', icon: FileSpreadsheet, path: '/import-export' },
      ],
    },
    {
      title: 'ADVANCED INTEL',
      items: [
        { label: 'AI Assistant', icon: Bot, path: '/ai-assistant', badge: 'AI' },
        { label: 'Backtesting Lab', icon: TestTubes, path: '/backtesting' },
      ],
    },
    {
      title: 'ACCOUNT & ADMIN',
      items: [
        { label: 'Trading Accounts', icon: Wallet, path: '/accounts' },
        { label: 'Settings & Cloud DB', icon: Settings, path: '/settings' },
        { label: 'Admin Console', icon: ShieldCheck, path: '/admin' },
      ],
    },
  ];

  return (
    <aside
      className={cn(
        'relative flex flex-col bg-[#0b1120] border-r border-slate-800/80 transition-all duration-300 select-none z-30 shrink-0 h-screen sticky top-0',
        isCollapsed ? 'w-20' : 'w-64'
      )}
    >
      {/* Brand Header */}
      <div className="flex items-center justify-between px-4 h-16 border-b border-slate-800/80 bg-slate-900/40">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-blue-600 via-blue-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/20 shrink-0">
            <TrendingUp className="h-5 w-5 text-white" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col">
              <span className="font-extrabold text-sm tracking-wider text-slate-100 flex items-center gap-1.5">
                TRADER'S DIARY
              </span>
              <span className="text-[10px] text-blue-400 font-medium tracking-tight flex items-center gap-1">
                <Sparkles className="h-2.5 w-2.5" /> PRO TRADING ENGINE
              </span>
            </div>
          )}
        </div>
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {navSections.map((section, idx) => (
          <div key={idx} className="space-y-1">
            {!isCollapsed && (
              <h4 className="px-3 text-[11px] font-bold text-slate-500 tracking-wider">
                {section.title}
              </h4>
            )}
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={cn(
                      'group flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all duration-150 relative',
                      isActive
                        ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30 font-semibold shadow-sm shadow-blue-500/5'
                        : item.highlight
                        ? 'bg-primary text-white hover:bg-blue-600 shadow-md shadow-blue-500/20'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60',
                      isCollapsed && 'justify-center px-0'
                    )}
                    title={isCollapsed ? item.label : undefined}
                  >
                    <Icon className={cn('h-4 w-4 shrink-0 transition-transform group-hover:scale-110', isActive ? 'text-blue-400' : '')} />
                    {!isCollapsed && (
                      <span className="flex-1 truncate">{item.label}</span>
                    )}
                    {!isCollapsed && item.badge && (
                      <span className="text-[10px] font-bold bg-blue-500/20 text-blue-400 border border-blue-500/30 px-1.5 py-0.2 rounded">
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* User Footer Card */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-900/60">
        <NavLink
          to="/profile"
          className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-800/60 transition-colors"
        >
          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-bold flex items-center justify-center text-xs shrink-0 ring-2 ring-slate-800">
            {profile?.display_name ? profile.display_name.charAt(0).toUpperCase() : 'T'}
          </div>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-slate-200 truncate">
                {profile?.display_name || 'Active Trader'}
              </p>
              <p className="text-[10px] text-slate-400 truncate">
                Plan: <span className="text-emerald-400 font-semibold">Pro Tier</span>
              </p>
            </div>
          )}
        </NavLink>
      </div>
    </aside>
  );
};
