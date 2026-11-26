import { create } from 'zustand';
import { TradingAccount } from '../types/database.types';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { useAuthStore } from './authStore';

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

const LOCAL_STORAGE_ACCOUNTS_KEY = 'traders_diary_accounts';

const INITIAL_ACCOUNTS: TradingAccount[] = [
  {
    id: 'acc_ibkr_01',
    user_id: 'usr_default_demo_01',
    account_name: 'Interactive Brokers Pro',
    broker: 'Interactive Brokers',
    account_type: 'margin',
    initial_balance: 50000,
    current_balance: 56420,
    currency: 'USD',
    is_default: true,
    is_archived: false,
    description: 'Primary intraday & swing stock/options trading account',
    created_at: new Date('2026-01-01').toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'acc_binance_02',
    user_id: 'usr_default_demo_01',
    account_name: 'Binance Futures',
    broker: 'Binance',
    account_type: 'trading',
    initial_balance: 10000,
    current_balance: 13850,
    currency: 'USD',
    is_default: false,
    is_archived: false,
    description: 'Crypto perpetuals and swing setups',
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

    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('accounts')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true });

      if (!error && data) {
        set({
          accounts: data,
          selectedAccountId: get().selectedAccountId || (data.length > 0 ? data[0].id : null),
          isLoading: false,
        });
        return;
      }
    }

    // Local persistence
    const saved = localStorage.getItem(LOCAL_STORAGE_ACCOUNTS_KEY);
    let accounts: TradingAccount[] = INITIAL_ACCOUNTS;
    if (saved) {
      try {
        accounts = JSON.parse(saved);
      } catch {
        accounts = INITIAL_ACCOUNTS;
      }
    } else {
      localStorage.setItem(LOCAL_STORAGE_ACCOUNTS_KEY, JSON.stringify(INITIAL_ACCOUNTS));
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

    if (isSupabaseConfigured && user) {
      const { data: created } = await supabase
        .from('accounts')
        .insert([{ ...data, user_id: user.id }])
        .select()
        .single();
      if (created) {
        set((state) => ({ accounts: [...state.accounts, created] }));
        return created;
      }
    }

    const updated = [...get().accounts, newAccount];
    localStorage.setItem(LOCAL_STORAGE_ACCOUNTS_KEY, JSON.stringify(updated));
    set({ accounts: updated, selectedAccountId: newAccount.id });
    return newAccount;
  },

  updateAccount: async (id, updates) => {
    if (isSupabaseConfigured) {
      await supabase.from('accounts').update(updates).eq('id', id);
    }
    const updated = get().accounts.map((acc) =>
      acc.id === id ? { ...acc, ...updates, updated_at: new Date().toISOString() } : acc
    );
    localStorage.setItem(LOCAL_STORAGE_ACCOUNTS_KEY, JSON.stringify(updated));
    set({ accounts: updated });
  },

  deleteAccount: async (id) => {
    if (isSupabaseConfigured) {
      await supabase.from('accounts').delete().eq('id', id);
    }
    const updated = get().accounts.filter((acc) => acc.id !== id);
    localStorage.setItem(LOCAL_STORAGE_ACCOUNTS_KEY, JSON.stringify(updated));
    set({
      accounts: updated,
      selectedAccountId: get().selectedAccountId === id ? (updated[0]?.id || null) : get().selectedAccountId,
    });
  },
}));
