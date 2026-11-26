import { create } from 'zustand';
import { UserProfile } from '../types/database.types';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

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

const LOCAL_STORAGE_USER_KEY = 'traders_diary_auth_user';
const LOCAL_STORAGE_PROFILE_KEY = 'traders_diary_auth_profile';

const DEFAULT_MOCK_PROFILE: UserProfile = {
  id: 'usr_default_demo_01',
  display_name: 'Alex Trader',
  country: 'US',
  timezone: 'America/New_York',
  base_currency: 'USD',
  experience_level: 'intermediate',
  markets_traded: ['stocks', 'options'],
  theme: 'dark',
  risk_per_trade_pct: 1.0,
  max_daily_loss: 500,
  max_weekly_loss: 1500,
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

    if (isSupabaseConfigured) {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();

          set({
            user: { id: session.user.id, email: session.user.email || '' },
            profile: profile || null,
            isLoading: false,
          });

          // Listen to auth changes
          supabase.auth.onAuthStateChange(async (_event, session) => {
            if (session?.user) {
              const { data: profile } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', session.user.id)
                .single();
              set({
                user: { id: session.user.id, email: session.user.email || '' },
                profile: profile || null,
              });
            } else {
              set({ user: null, profile: null });
            }
          });
          return;
        }
      } catch (err) {
        console.error('Supabase auth init error:', err);
      }
    }

    // Local / Offline fallback persistence
    const savedUser = localStorage.getItem(LOCAL_STORAGE_USER_KEY);
    const savedProfile = localStorage.getItem(LOCAL_STORAGE_PROFILE_KEY);

    if (savedUser) {
      try {
        set({
          user: JSON.parse(savedUser),
          profile: savedProfile ? JSON.parse(savedProfile) : DEFAULT_MOCK_PROFILE,
          isLoading: false,
        });
      } catch {
        set({ user: null, profile: null, isLoading: false });
      }
    } else {
      // Initialize with default demo user for instant explore capability
      const initialUser = { id: 'usr_default_demo_01', email: 'trader@example.com' };
      localStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(initialUser));
      localStorage.setItem(LOCAL_STORAGE_PROFILE_KEY, JSON.stringify(DEFAULT_MOCK_PROFILE));
      set({
        user: initialUser,
        profile: DEFAULT_MOCK_PROFILE,
        isLoading: false,
      });
    }
  },

  signUp: async (email, password, displayName) => {
    set({ isLoading: true, error: null });

    if (isSupabaseConfigured) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: displayName },
        },
      });

      if (error) {
        set({ isLoading: false, error: error.message });
        return { error: error.message };
      }

      if (data.user) {
        const newProfile: UserProfile = {
          id: data.user.id,
          display_name: displayName,
          country: 'US',
          timezone: 'UTC',
          base_currency: 'USD',
          experience_level: 'intermediate',
          markets_traded: ['stocks'],
          theme: 'dark',
          risk_per_trade_pct: 1.0,
          max_daily_loss: 500,
          max_weekly_loss: 1500,
          max_open_positions: 5,
          max_daily_trades: 10,
          is_onboarded: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        set({
          user: { id: data.user.id, email: data.user.email || email },
          profile: newProfile,
          isLoading: false,
        });
      }
      return {};
    }

    // Local simulated user creation
    const userId = 'usr_' + Date.now();
    const newUser = { id: userId, email };
    const newProfile: UserProfile = {
      id: userId,
      display_name: displayName,
      country: 'US',
      timezone: 'UTC',
      base_currency: 'USD',
      experience_level: 'beginner',
      markets_traded: ['stocks'],
      theme: 'dark',
      risk_per_trade_pct: 1.0,
      max_daily_loss: 500,
      max_weekly_loss: 1500,
      max_open_positions: 5,
      max_daily_trades: 10,
      is_onboarded: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    localStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(newUser));
    localStorage.setItem(LOCAL_STORAGE_PROFILE_KEY, JSON.stringify(newProfile));

    set({ user: newUser, profile: newProfile, isLoading: false });
    return {};
  },

  signIn: async (email, password) => {
    set({ isLoading: true, error: null });

    if (isSupabaseConfigured) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        set({ isLoading: false, error: error.message });
        return { error: error.message };
      }

      if (data.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .single();

        set({
          user: { id: data.user.id, email: data.user.email || email },
          profile: profile || null,
          isLoading: false,
        });
      }
      return {};
    }

    // Local simulated login
    const user = { id: 'usr_default_demo_01', email };
    localStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(user));
    const savedProfile = localStorage.getItem(LOCAL_STORAGE_PROFILE_KEY);
    const profile = savedProfile ? JSON.parse(savedProfile) : DEFAULT_MOCK_PROFILE;

    set({ user, profile, isLoading: false });
    return {};
  },

  signOut: async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem(LOCAL_STORAGE_USER_KEY);
    localStorage.removeItem(LOCAL_STORAGE_PROFILE_KEY);
    set({ user: null, profile: null });
  },

  updateProfile: async (updates) => {
    const { user, profile } = get();
    if (!user || !profile) return;

    const updated = { ...profile, ...updates, updated_at: new Date().toISOString() };

    if (isSupabaseConfigured) {
      await supabase.from('profiles').update(updates).eq('id', user.id);
    } else {
      localStorage.setItem(LOCAL_STORAGE_PROFILE_KEY, JSON.stringify(updated));
    }

    set({ profile: updated });
  },

  completeOnboarding: async (data) => {
    const { updateProfile } = get();
    await updateProfile({ ...data, is_onboarded: true });
  },
}));
