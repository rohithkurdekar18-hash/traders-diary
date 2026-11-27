import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  ChevronDown,
  LogOut,
  User,
  Settings,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { useAuthStore } from '../../store/authStore';
import { useAccountStore } from '../../store/accountStore';
import { formatCurrency } from '../../lib/utils';

export const Topbar: React.FC = () => {
  const navigate = useNavigate();
  const { profile, signOut } = useAuthStore();
  const { accounts, selectedAccountId } = useAccountStore();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const selectedAccount = accounts.find((a) => a.id === selectedAccountId) || accounts[0];

  return (
    <header className="h-16 border-b border-slate-200/80 bg-white/70 backdrop-blur-md sticky top-0 z-20 px-6 flex items-center justify-between">
      {/* Left: Account Pill */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/90 border border-slate-200 shadow-sm text-left">
          <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-semibold text-slate-800">
            {selectedAccount ? selectedAccount.account_name : 'Trading Account'}
          </span>
          {selectedAccount && (
            <span className="ml-1 pl-2 border-l border-slate-200 text-xs font-mono font-bold text-blue-600">
              {formatCurrency(selectedAccount.current_balance, selectedAccount.currency)}
            </span>
          )}
        </div>
      </div>

      {/* Right: Quick + Add Trade button & profile */}
      <div className="flex items-center gap-3">
        <Button
          variant="primary"
          size="sm"
          onClick={() => navigate('/add-trade')}
          className="shadow-md shadow-orange-500/20 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-xs"
        >
          <Plus className="h-4 w-4 mr-1" /> Add Trade
        </Button>

        {/* User Menu */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 p-1 pl-2 rounded-xl bg-white/90 hover:bg-slate-100 border border-slate-200 transition-colors shadow-sm"
          >
            <div className="h-7 w-7 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center text-xs">
              {profile?.display_name ? profile.display_name.charAt(0).toUpperCase() : 'U'}
            </div>
            <ChevronDown className="h-3 w-3 text-slate-500 mr-1" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-48 rounded-xl bg-white border border-slate-200 shadow-xl p-1.5 z-50 animate-in fade-in slide-in-from-top-2">
              <div className="px-3 py-2 border-b border-slate-100 mb-1">
                <p className="text-xs font-bold text-slate-900">{profile?.display_name || 'Trader'}</p>
                <p className="text-[10px] text-slate-500 truncate">{profile?.base_currency || 'USD'} Base</p>
              </div>
              <button
                onClick={() => {
                  setShowUserMenu(false);
                  navigate('/settings');
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-xs text-slate-700 hover:bg-slate-100 flex items-center gap-2"
              >
                <Settings className="h-3.5 w-3.5" /> Settings
              </button>
              <div className="my-1 border-t border-slate-100" />
              <button
                onClick={async () => {
                  setShowUserMenu(false);
                  await signOut();
                  navigate('/login');
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-xs text-red-600 hover:bg-red-50 flex items-center gap-2 font-medium"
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
