import { create } from 'zustand';
import { TradingAccount } from '../types/database.types';
import { useAuthStore } from './authStore';
import { scheduleExcelSync, STORAGE_KEYS } from '../lib/excelDb';

interface AccountState {
  accounts: TradingAccount[];
  selectedAccountId: string | null;
  isLoading: boolean;
  fetchAccounts: () => Promise<void>;
  setSelectedAccount: (id: string) => void;
  createAccount: (data: Omit<TradingAccount, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => Promise<TradingAccount>;
  updateAccount: (id: string, updates: Partial<TradingAccount>) => Promise<void>;
  deleteAccount: (id: string) => Promise<void>;
}

const INITIAL_ACCOUNTS: TradingAccount[] = [
  {
    id: 'acc_zerodha_in_01',
    user_id: 'usr_default_demo_01',
    account_name: 'Zerodha Kite (Indian Market)',
    broker: 'Zerodha',
    account_type: 'trading',
    initial_balance: 200000,
    current_balance: 215400,
    currency: 'INR',
    is_default: true,
    is_archived: false,
    description: 'Primary Indian NSE / BSE / F&O & MCX account in INR',
    created_at: new Date('2026-01-01').toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'acc_binance_02',
    user_id: 'usr_default_demo_01',
    account_name: 'Binance / FX Global',
    broker: 'Binance & Exness',
    account_type: 'trading',
    initial_balance: 10000,
    current_balance: 13850,
    currency: 'USD',
    is_default: false,
    is_archived: false,
    description: 'Crypto perpetuals & Forex pairs in USD',
    created_at: new Date('2026-01-15').toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export const useAccountStore = create<AccountState>((set, get) => ({
  accounts: [],
  selectedAccountId: null,
  isLoading: false,

  fetchAccounts: async () => {
    set({ isLoading: true });
    const user = useAuthStore.getState().user;
    if (!user) {
      set({ accounts: [], isLoading: false });
      return;
    }

    const saved = localStorage.getItem(STORAGE_KEYS.ACCOUNTS);
    let accounts: TradingAccount[] = INITIAL_ACCOUNTS;
    if (saved) {
      try {
        accounts = JSON.parse(saved);
      } catch {
        accounts = INITIAL_ACCOUNTS;
      }
    } else {
      localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(INITIAL_ACCOUNTS));
      scheduleExcelSync();
    }

    set({
      accounts,
      selectedAccountId: get().selectedAccountId || (accounts.length > 0 ? accounts[0].id : null),
      isLoading: false,
    });
  },

  setSelectedAccount: (id: string) => {
    set({ selectedAccountId: id });
  },

  createAccount: async (data) => {
    const user = useAuthStore.getState().user;
    const newAccount: TradingAccount = {
      id: 'acc_' + Date.now(),
      user_id: user?.id || 'usr_default_demo_01',
      ...data,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const updated = [...get().accounts, newAccount];
    localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(updated));
    set({ accounts: updated, selectedAccountId: newAccount.id });
    scheduleExcelSync();
    return newAccount;
  },

  updateAccount: async (id, updates) => {
    const updated = get().accounts.map((acc) =>
      acc.id === id ? { ...acc, ...updates, updated_at: new Date().toISOString() } : acc
    );
    localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(updated));
    set({ accounts: updated });
    scheduleExcelSync();
  },

  deleteAccount: async (id) => {
    const updated = get().accounts.filter((acc) => acc.id !== id);
    localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(updated));
    set({
      accounts: updated,
      selectedAccountId: get().selectedAccountId === id ? (updated[0]?.id || null) : get().selectedAccountId,
    });
    scheduleExcelSync();
  },
}));
