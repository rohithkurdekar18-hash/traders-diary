import React, { useEffect, useState } from 'react';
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
  X,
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

interface SidebarProps {
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen = false, onMobileClose }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const location = useLocation();
  const { profile } = useAuthStore();

  useEffect(() => {
    onMobileClose?.();
  }, [location.pathname]);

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
        { label: 'Settings & Excel DB', icon: Settings, path: '/settings' },
        { label: 'Admin Console', icon: ShieldCheck, path: '/admin' },
      ],
    },
  ];

  const collapsed = mobileOpen ? false : isCollapsed;

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/45 backdrop-blur-xs md:hidden animate-in fade-in duration-150"
          onClick={onMobileClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={cn(
          'flex flex-col bg-white/95 md:bg-white/85 backdrop-blur-md border-r border-slate-200/90 transition-all duration-300 select-none shrink-0 shadow-xl md:shadow-sm',
          'fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] md:static md:h-[100dvh] md:sticky md:top-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
          collapsed ? 'md:w-20' : 'md:w-64'
        )}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between px-4 h-16 border-b border-slate-200/80 bg-white/60">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-blue-600 via-sky-500 to-orange-500 flex items-center justify-center shadow-md shadow-blue-500/20 shrink-0">
              <TrendingUp className="h-5 w-5 text-white" />
            </div>
            {!collapsed && (
              <div className="flex flex-col">
                <span className="font-extrabold text-sm tracking-wider text-slate-900 flex items-center gap-1.5">
                  TRADER'S DIARY
                </span>
                <span className="text-[10px] text-orange-600 font-semibold tracking-tight flex items-center gap-1">
                  <Sparkles className="h-2.5 w-2.5" /> PRO TRADING ENGINE
                </span>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden md:inline-flex p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onMobileClose}
            className="md:hidden p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation List */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {navSections.map((section, idx) => (
            <div key={idx} className="space-y-1">
              {!collapsed && (
                <h4 className="px-3 text-[10px] font-bold text-slate-400 tracking-wider uppercase">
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
                      onClick={() => onMobileClose?.()}
                      className={cn(
                        'group flex items-center gap-3 px-3 py-2.5 md:py-2 rounded-xl text-xs font-medium transition-all duration-150 relative',
                        isActive
                          ? 'bg-blue-600 text-white font-semibold shadow-md shadow-blue-500/25'
                          : item.highlight
                          ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white hover:from-orange-600 hover:to-amber-600 shadow-sm shadow-orange-500/20 font-semibold'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80',
                        collapsed && 'justify-center px-0'
                      )}
                      title={collapsed ? item.label : undefined}
                    >
                      <Icon
                        className={cn(
                          'h-4 w-4 shrink-0 transition-transform group-hover:scale-110',
                          isActive || item.highlight ? 'text-white' : 'text-slate-500 group-hover:text-slate-800'
                        )}
                      />
                      {!collapsed && (
                        <span className="flex-1 truncate">{item.label}</span>
                      )}
                      {!collapsed && item.badge && (
                        <span
                          className={cn(
                            'text-[10px] font-bold px-1.5 py-0.2 rounded',
                            isActive
                              ? 'bg-white/20 text-white border border-white/30'
                              : 'bg-blue-100 text-blue-700 border border-blue-200'
                          )}
                        >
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
        <div className="p-3 border-t border-slate-200/80 bg-white/50 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <NavLink
            to="/profile"
            onClick={() => onMobileClose?.()}
            className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-100/80 transition-colors"
          >
            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-600 to-orange-500 text-white font-bold flex items-center justify-center text-xs shrink-0 shadow-sm">
              {profile?.display_name ? profile.display_name.charAt(0).toUpperCase() : 'T'}
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-800 truncate">
                  {profile?.display_name || 'Active Trader'}
                </p>
                <p className="text-[10px] text-slate-500 truncate">
                  Plan: <span className="text-emerald-600 font-bold">Pro Tier</span>
                </p>
              </div>
            )}
          </NavLink>
        </div>
      </aside>
    </>
  );
};
