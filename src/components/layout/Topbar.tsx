import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  FileSpreadsheet,
  Moon,
  Sun,
  Plus,
  ChevronDown,
  LogOut,
  User,
  ShieldAlert,
  Menu,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useAuthStore } from '../../store/authStore';
import { useAccountStore } from '../../store/accountStore';
import { getExcelSyncStatus, subscribeExcelSyncStatus } from '../../lib/excelDb';
import { formatCurrency } from '../../lib/utils';

interface TopbarProps {
  onOpenMobileMenu?: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({ onOpenMobileMenu }) => {
  const navigate = useNavigate();
  const { profile, signOut } = useAuthStore();
  const { accounts, selectedAccountId, setSelectedAccount } = useAccountStore();
  const [isThemeDark, setIsThemeDark] = useState(false);
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [excelStatus, setExcelStatus] = useState(() => getExcelSyncStatus());

  useEffect(() => {
    return subscribeExcelSyncStatus((status) => setExcelStatus(status));
  }, []);

  const selectedAccount = accounts.find((a) => a.id === selectedAccountId) || accounts[0];

  const toggleTheme = () => {
    setIsThemeDark(!isThemeDark);
    document.documentElement.classList.toggle('dark');
    document.documentElement.classList.toggle('light');
  };

  return (
    <header className="h-14 sm:h-16 border-b border-slate-200/80 bg-white/75 backdrop-blur-md sticky top-0 z-20 px-3 sm:px-6 flex items-center justify-between gap-2">
      {/* Left: Mobile Hamburger + Account Switcher & Excel Badge */}
      <div className="flex items-center gap-2 sm:gap-4 min-w-0">
        {onOpenMobileMenu && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="md:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors shrink-0"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        )}

        {/* Account Selector Pill */}
        <div className="relative min-w-0">
          <button
            onClick={() => {
              setShowAccountMenu(!showAccountMenu);
              setShowUserMenu(false);
            }}
            className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/95 border border-slate-200 hover:bg-slate-50 transition-colors text-left shadow-sm max-w-[180px] sm:max-w-none"
          >
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <div className="flex flex-col min-w-0">
              <span className="hidden sm:block text-[10px] text-slate-400 font-bold leading-tight">
                ACTIVE ACCOUNT
              </span>
              <span className="text-xs font-semibold text-slate-800 flex items-center gap-1 truncate">
                <span className="truncate">{selectedAccount ? selectedAccount.account_name : 'No Account'}</span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              </span>
            </div>
            {selectedAccount && (
              <span className="hidden md:inline ml-2 pl-2 border-l border-slate-200 text-xs font-mono font-bold text-blue-600 shrink-0">
                {formatCurrency(selectedAccount.current_balance, selectedAccount.currency)}
              </span>
            )}
          </button>

          {showAccountMenu && (
            <div className="absolute left-0 mt-2 w-64 max-w-[calc(100vw-1.5rem)] rounded-xl bg-white border border-slate-200 shadow-xl p-2 z-50 animate-in fade-in slide-in-from-top-2">
              <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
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
                      ? 'bg-blue-50 text-blue-700 border border-blue-200 font-semibold'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <div className="truncate">
                    <p className="font-semibold truncate">{acc.account_name}</p>
                    <p className="text-[10px] text-slate-500">{acc.broker}</p>
                  </div>
                  <span className="font-mono text-xs text-slate-800 font-semibold">
                    {formatCurrency(acc.current_balance, acc.currency)}
                  </span>
                </button>
              ))}
              <div className="pt-2 mt-2 border-t border-slate-100">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full text-xs text-blue-600 justify-start"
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

        {/* Excel Database Status indicator */}
        <div
          onClick={() => navigate('/settings')}
          className="cursor-pointer"
          title={
            excelStatus.mode === 'disk_excel'
              ? `Synced to ${excelStatus.filePath}${excelStatus.lastSavedAt ? ` (Last saved: ${new Date(excelStatus.lastSavedAt).toLocaleTimeString()})` : ''}`
              : `Excel Workbook Cache (${excelStatus.linkedFileName || excelStatus.filePath}). Click to download or link .xlsx file.`
          }
        >
          {excelStatus.isSyncing ? (
            <Badge variant="warning" size="sm" className="hidden sm:inline-flex gap-1.5 py-1 px-2.5">
              <FileSpreadsheet className="h-3 w-3 text-orange-600 animate-pulse" />
              <span>SAVING EXCEL...</span>
            </Badge>
          ) : excelStatus.mode === 'disk_excel' ? (
            <Badge variant="profit" size="sm" className="hidden sm:inline-flex gap-1.5 py-1 px-2.5">
              <FileSpreadsheet className="h-3 w-3 text-emerald-600" />
              <span>EXCEL DB SYNCED</span>
            </Badge>
          ) : (
            <Badge variant="warning" size="sm" className="hidden sm:inline-flex gap-1.5 py-1 px-2.5">
              <FileSpreadsheet className="h-3 w-3 text-orange-600" />
              <span>{excelStatus.linkedFileName ? `EXCEL: ${excelStatus.linkedFileName}` : 'EXCEL WORKBOOK'}</span>
            </Badge>
          )}
        </div>
      </div>

      {/* Right: Quick actions, notifications, user avatar */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        <Button
          variant="primary"
          size="sm"
          onClick={() => navigate('/add-trade')}
          className="shadow-md shadow-orange-500/20 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold px-2.5 sm:px-3"
        >
          <Plus className="h-4 w-4 sm:mr-1" />
          <span className="hidden sm:inline">Add Trade</span>
        </Button>

        {/* Risk Warning Indicator */}
        <button
          onClick={() => navigate('/risk')}
          className="hidden sm:inline-flex p-2 rounded-xl text-slate-500 hover:text-orange-600 hover:bg-orange-50 transition-colors relative"
          title="Risk Monitor"
        >
          <ShieldAlert className="h-4 w-4" />
        </button>

        {/* Notifications */}
        <button
          onClick={() => navigate('/goals')}
          className="hidden sm:inline-flex p-2 rounded-xl text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors relative"
          title="Goals & Notifications"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-blue-600 ring-2 ring-white" />
        </button>

        {/* Dark/Light toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
          title="Toggle Dark/Light Mode"
        >
          {isThemeDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        {/* User Menu */}
        <div className="relative">
          <button
            onClick={() => {
              setShowUserMenu(!showUserMenu);
              setShowAccountMenu(false);
            }}
            className="flex items-center gap-1.5 sm:gap-2 p-1 pl-1.5 sm:pl-2 rounded-xl bg-white/95 hover:bg-slate-50 border border-slate-200 transition-colors shadow-sm"
          >
            <div className="h-7 w-7 rounded-lg bg-gradient-to-tr from-blue-600 to-orange-500 text-white font-bold flex items-center justify-center text-xs">
              {profile?.display_name ? profile.display_name.charAt(0).toUpperCase() : 'U'}
            </div>
            <ChevronDown className="h-3 w-3 text-slate-500 mr-1" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-52 rounded-xl bg-white border border-slate-200 shadow-2xl p-1.5 z-50 animate-in fade-in slide-in-from-top-2">
              <div className="px-3 py-2 border-b border-slate-100 mb-1">
                <p className="text-xs font-bold text-slate-900">{profile?.display_name || 'Trader'}</p>
                <p className="text-[10px] text-slate-500 truncate">{profile?.base_currency || 'USD'} Base Currency</p>
              </div>
              <button
                onClick={() => {
                  setShowUserMenu(false);
                  navigate('/profile');
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-xs text-slate-700 hover:bg-slate-100 flex items-center gap-2"
              >
                <User className="h-3.5 w-3.5" /> Trader Profile
              </button>
              <button
                onClick={() => {
                  setShowUserMenu(false);
                  navigate('/settings');
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-xs text-slate-700 hover:bg-slate-100 flex items-center gap-2"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" /> Excel Database & Settings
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
