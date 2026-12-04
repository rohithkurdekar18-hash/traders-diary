import { create } from 'zustand';
import { UserProfile } from '../types/database.types';
import { initializeExcelDatabase, scheduleExcelSync, STORAGE_KEYS } from '../lib/excelDb';

interface AuthState {
  user: { id: string; email: string } | null;
  profile: UserProfile | null;
  isLoading: boolean;
  error: string | null;
  initialize: () => Promise<void>;
  signUp: (email: string, password: string, displayName: string) => Promise<{ error?: string }>;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  completeOnboarding: (data: Partial<UserProfile>) => Promise<void>;
}

const DEFAULT_MOCK_PROFILE: UserProfile = {
  id: 'usr_default_demo_01',
  display_name: 'Alex Trader',
  country: 'IN',
  timezone: 'Asia/Kolkata',
  base_currency: 'INR',
  experience_level: 'intermediate',
  markets_traded: ['indian_stocks', 'indian_options', 'crypto', 'forex'],
  theme: 'light',
  risk_per_trade_pct: 1.0,
  max_daily_loss: 5000,
  max_weekly_loss: 15000,
  max_open_positions: 5,
  max_daily_trades: 10,
  is_onboarded: true,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  profile: null,
  isLoading: true,
  error: null,

  initialize: async () => {
    set({ isLoading: true });

    // Load from Excel workbook on disk if available
    await initializeExcelDatabase();

    const savedUser = localStorage.getItem(STORAGE_KEYS.USER);
    const savedProfile = localStorage.getItem(STORAGE_KEYS.PROFILE);

    if (savedUser) {
      try {
        set({
          user: JSON.parse(savedUser),
          profile: savedProfile ? JSON.parse(savedProfile) : DEFAULT_MOCK_PROFILE,
          isLoading: false,
        });
        return;
      } catch {
        // fallback below
      }
    }

    const initialUser = { id: 'usr_default_demo_01', email: 'trader@tradersdiary.local' };
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(initialUser));
    if (!savedProfile) {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(DEFAULT_MOCK_PROFILE));
    }
    set({
      user: initialUser,
      profile: savedProfile ? JSON.parse(savedProfile) : DEFAULT_MOCK_PROFILE,
      isLoading: false,
    });
    scheduleExcelSync();
  },

  signUp: async (email, _password, displayName) => {
    set({ isLoading: true, error: null });

    const userId = 'usr_' + Date.now();
    const newUser = { id: userId, email };
    const newProfile: UserProfile = {
      id: userId,
      display_name: displayName,
      country: 'IN',
      timezone: 'Asia/Kolkata',
      base_currency: 'INR',
      experience_level: 'beginner',
      markets_traded: ['indian_stocks', 'crypto', 'forex'],
      theme: 'light',
      risk_per_trade_pct: 1.0,
      max_daily_loss: 5000,
      max_weekly_loss: 15000,
      max_open_positions: 5,
      max_daily_trades: 10,
      is_onboarded: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(newUser));
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(newProfile));

    set({ user: newUser, profile: newProfile, isLoading: false });
    scheduleExcelSync();
    return {};
  },

  signIn: async (email, _password) => {
    set({ isLoading: true, error: null });

    const user = { id: 'usr_default_demo_01', email };
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    const savedProfile = localStorage.getItem(STORAGE_KEYS.PROFILE);
    const profile = savedProfile ? JSON.parse(savedProfile) : DEFAULT_MOCK_PROFILE;
    if (!savedProfile) {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
    }

    set({ user, profile, isLoading: false });
    scheduleExcelSync();
    return {};
  },

  signOut: async () => {
    localStorage.removeItem(STORAGE_KEYS.USER);
    set({ user: null, profile: null });
  },

  updateProfile: async (updates) => {
    const { user, profile } = get();
    if (!user || !profile) return;

    const updated = { ...profile, ...updates, updated_at: new Date().toISOString() };
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(updated));
    set({ profile: updated });
    scheduleExcelSync();
  },

  completeOnboarding: async (data) => {
    const { updateProfile } = get();
    await updateProfile({ ...data, is_onboarded: true });
  },
}));
