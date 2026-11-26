import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Database,
  Moon,
  Sun,
  Plus,
  ChevronDown,
  LogOut,
  User,
  ShieldAlert,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useAuthStore } from '../../store/authStore';
import { useAccountStore } from '../../store/accountStore';
import { isSupabaseConfigured } from '../../lib/supabase';
import { formatCurrency } from '../../lib/utils';

export const Topbar: React.FC = () => {
  const navigate = useNavigate();
  const { profile, signOut } = useAuthStore();
  const { accounts, selectedAccountId, setSelectedAccount } = useAccountStore();
  const [isThemeDark, setIsThemeDark] = useState(true);
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const selectedAccount = accounts.find((a) => a.id === selectedAccountId) || accounts[0];

  const toggleTheme = () => {
    setIsThemeDark(!isThemeDark);
    document.documentElement.classList.toggle('dark');
  };

  return (
    <header className="h-16 border-b border-slate-800/80 bg-slate-900/60 backdrop-blur-md sticky top-0 z-20 px-6 flex items-center justify-between">
      {/* Left: Account Switcher & Market Badge */}
      <div className="flex items-center gap-4">
        {/* Account Selector Pill */}
        <div className="relative">
          <button
            onClick={() => setShowAccountMenu(!showAccountMenu)}
            className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700/60 hover:bg-slate-700/80 transition-colors text-left"
          >
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-400 leading-tight">ACTIVE ACCOUNT</span>
              <span className="text-xs font-semibold text-slate-100 flex items-center gap-1.5">
                {selectedAccount ? selectedAccount.account_name : 'No Account'}
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </span>
            </div>
            {selectedAccount && (
              <span className="ml-2 pl-2 border-l border-slate-700 text-xs font-mono font-bold text-emerald-400">
                {formatCurrency(selectedAccount.current_balance, selectedAccount.currency)}
              </span>
            )}
          </button>

          {showAccountMenu && (
            <div className="absolute left-0 mt-2 w-64 rounded-xl bg-slate-900 border border-slate-800 shadow-xl p-2 z-50 animate-in fade-in slide-in-from-top-2">
              <div className="px-2 py-1 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Select Trading Account
              </div>
              {accounts.map((acc) => (
                <button
                  key={acc.id}
                  onClick={() => {
                    setSelectedAccount(acc.id);
                    setShowAccountMenu(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs flex items-center justify-between transition-colors ${
                    acc.id === selectedAccountId
                      ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div className="truncate">
                    <p className="font-semibold truncate">{acc.account_name}</p>
                    <p className="text-[10px] text-slate-500">{acc.broker}</p>
                  </div>
                  <span className="font-mono text-xs text-slate-200">
                    {formatCurrency(acc.current_balance, acc.currency)}
                  </span>
                </button>
              ))}
              <div className="pt-2 mt-2 border-t border-slate-800">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full text-xs text-blue-400 justify-start"
                  onClick={() => {
                    setShowAccountMenu(false);
                    navigate('/accounts');
                  }}
                >
                  <Plus className="h-3.5 w-3.5 mr-1" /> Add New Trading Account
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Database Status indicator */}
        <div
          onClick={() => navigate('/settings')}
          className="cursor-pointer"
          title={isSupabaseConfigured ? 'Connected to live Supabase PostgreSQL' : 'Running on Local Persistent Store (Click to configure Supabase)'}
        >
          {isSupabaseConfigured ? (
            <Badge variant="profit" size="sm" className="hidden sm:inline-flex gap-1.5 py-1 px-2.5">
              <Database className="h-3 w-3 text-emerald-400" />
              <span>SUPABASE ACTIVE</span>
            </Badge>
          ) : (
            <Badge variant="warning" size="sm" className="hidden sm:inline-flex gap-1.5 py-1 px-2.5">
              <Database className="h-3 w-3 text-amber-400" />
              <span>LOCAL STORE MODE</span>
            </Badge>
          )}
        </div>
      </div>

      {/* Right: Quick actions, notifications, user avatar */}
      <div className="flex items-center gap-3">
        <Button
          variant="primary"
          size="sm"
          onClick={() => navigate('/add-trade')}
          className="shadow-md shadow-blue-500/20 font-semibold"
        >
          <Plus className="h-4 w-4 mr-1" />
          <span className="hidden sm:inline">Add Trade</span>
        </Button>

        {/* Risk Warning Indicator */}
        <button
          onClick={() => navigate('/risk')}
          className="p-2 rounded-xl text-slate-400 hover:text-amber-400 hover:bg-slate-800 transition-colors relative"
          title="Risk Monitor"
        >
          <ShieldAlert className="h-4 w-4" />
        </button>

        {/* Notifications */}
        <button
          onClick={() => navigate('/goals')}
          className="p-2 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors relative"
          title="Notifications"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-blue-500 ring-2 ring-slate-900" />
        </button>

        {/* Dark/Light toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
          title="Toggle Dark/Light Mode"
        >
          {isThemeDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        {/* User Menu */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 p-1 pl-2 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 transition-colors"
          >
            <div className="h-7 w-7 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center text-xs">
              {profile?.display_name ? profile.display_name.charAt(0).toUpperCase() : 'U'}
            </div>
            <ChevronDown className="h-3 w-3 text-slate-400 mr-1" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-52 rounded-xl bg-slate-900 border border-slate-800 shadow-2xl p-1.5 z-50 animate-in fade-in slide-in-from-top-2">
              <div className="px-3 py-2 border-b border-slate-800/80 mb-1">
                <p className="text-xs font-semibold text-slate-200">{profile?.display_name || 'Trader'}</p>
                <p className="text-[10px] text-slate-400 truncate">{profile?.base_currency || 'USD'} Base Currency</p>
              </div>
              <button
                onClick={() => {
                  setShowUserMenu(false);
                  navigate('/profile');
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-xs text-slate-300 hover:bg-slate-800 flex items-center gap-2"
              >
                <User className="h-3.5 w-3.5" /> Trader Profile
              </button>
              <button
                onClick={() => {
                  setShowUserMenu(false);
                  navigate('/settings');
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-xs text-slate-300 hover:bg-slate-800 flex items-center gap-2"
              >
                <Database className="h-3.5 w-3.5" /> Database & Settings
              </button>
              <div className="my-1 border-t border-slate-800" />
              <button
                onClick={async () => {
                  setShowUserMenu(false);
                  await signOut();
                  navigate('/login');
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-xs text-loss hover:bg-red-500/10 flex items-center gap-2"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
