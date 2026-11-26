import { create } from 'zustand';
import { WatchlistItem, GoalChallenge, BacktestRecord } from '../types/database.types';

interface WatchlistState {
  items: WatchlistItem[];
  addItem: (data: Omit<WatchlistItem, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => void;
  deleteItem: (id: string) => void;
}

const LOCAL_STORAGE_WATCHLIST = 'traders_diary_watchlist';

const SEED_WATCHLIST: WatchlistItem[] = [
  {
    id: 'wl_01',
    user_id: 'usr_default_demo_01',
    name: 'Top Tech Momentum',
    instrument: 'NVDA',
    market: 'stocks',
    exchange: 'NASDAQ',
    current_price: 142.50,
    planned_entry: 144.00,
    stop_loss: 139.50,
    target_price: 152.00,
    market_bias: 'strong_bullish',
    support_level: 138.00,
    resistance_level: 144.00,
    notes: 'Watching cup-and-handle pattern breakout on 1h chart.',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'wl_02',
    user_id: 'usr_default_demo_01',
    name: 'Major FX & Crypto',
    instrument: 'ETH/USDT',
    market: 'crypto',
    exchange: 'Binance',
    current_price: 3450,
    planned_entry: 3380,
    stop_loss: 3260,
    target_price: 3800,
    market_bias: 'bullish',
    support_level: 3300,
    resistance_level: 3600,
    notes: 'Support retest zone after weekly breakout.',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export const useWatchlistStore = create<WatchlistState>((set, get) => {
  const saved = localStorage.getItem(LOCAL_STORAGE_WATCHLIST);
  return {
    items: saved ? JSON.parse(saved) : SEED_WATCHLIST,
    addItem: (data) => {
      const newItem: WatchlistItem = {
        id: 'wl_' + Date.now(),
        user_id: 'usr_default_demo_01',
        ...data,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      const updated = [newItem, ...get().items];
      localStorage.setItem(LOCAL_STORAGE_WATCHLIST, JSON.stringify(updated));
      set({ items: updated });
    },
    deleteItem: (id) => {
      const updated = get().items.filter((i) => i.id !== id);
      localStorage.setItem(LOCAL_STORAGE_WATCHLIST, JSON.stringify(updated));
      set({ items: updated });
    },
  };
});

// Goals and challenges store
interface GoalState {
  goals: GoalChallenge[];
  addGoal: (data: Omit<GoalChallenge, 'id' | 'user_id' | 'created_at'>) => void;
  updateGoalProgress: (id: string, currentVal: number, status?: GoalChallenge['status']) => void;
}

const LOCAL_STORAGE_GOALS = 'traders_diary_goals';

const SEED_GOALS: GoalChallenge[] = [
  {
    id: 'g_01',
    user_id: 'usr_default_demo_01',
    title: 'Strict 1% Risk Compliance (30 Days)',
    category: 'risk_discipline',
    target_value: 30,
    current_value: 18,
    unit: 'days',
    status: 'in_progress',
    notes: 'Never risk more than 1% account equity on any trade.',
    created_at: new Date().toISOString(),
  },
  {
    id: 'g_02',
    user_id: 'usr_default_demo_01',
    title: 'Pre-Market & Post-Trade Journaling',
    category: 'journaling',
    target_value: 20,
    current_value: 15,
    unit: 'entries',
    status: 'in_progress',
    notes: 'Complete a detailed review for every trade taken.',
    created_at: new Date().toISOString(),
  },
  {
    id: 'g_03',
    user_id: 'usr_default_demo_01',
    title: 'Achieve 2.0+ Profit Factor this Quarter',
    category: 'profitability',
    target_value: 2.0,
    current_value: 2.35,
    unit: 'ratio',
    status: 'achieved',
    notes: 'Maintain positive expectancy through selective setups.',
    created_at: new Date().toISOString(),
  },
];

export const useGoalStore = create<GoalState>((set, get) => {
  const saved = localStorage.getItem(LOCAL_STORAGE_GOALS);
  return {
    goals: saved ? JSON.parse(saved) : SEED_GOALS,
    addGoal: (data) => {
      const newG: GoalChallenge = {
        id: 'g_' + Date.now(),
        user_id: 'usr_default_demo_01',
        ...data,
        created_at: new Date().toISOString(),
      };
      const updated = [newG, ...get().goals];
      localStorage.setItem(LOCAL_STORAGE_GOALS, JSON.stringify(updated));
      set({ goals: updated });
    },
    updateGoalProgress: (id, current_value, status) => {
      const updated = get().goals.map((g) => {
        if (g.id !== id) return g;
        return {
          ...g,
          current_value,
          status: status || (current_value >= g.target_value ? 'achieved' : g.status),
        };
      });
      localStorage.setItem(LOCAL_STORAGE_GOALS, JSON.stringify(updated));
      set({ goals: updated });
    },
  };
});

// Backtesting store
interface BacktestState {
  backtests: BacktestRecord[];
  addBacktest: (data: Omit<BacktestRecord, 'id' | 'user_id' | 'created_at'>) => void;
}

const LOCAL_STORAGE_BACKTESTS = 'traders_diary_backtests';

const SEED_BACKTESTS: BacktestRecord[] = [
  {
    id: 'bt_01',
    user_id: 'usr_default_demo_01',
    title: 'ORB 15m Strategy Backtest on QQQ',
    instrument: 'QQQ',
    timeframe: '15m',
    period_start: '2025-06-01',
    period_end: '2025-12-31',
    total_trades: 85,
    winning_trades: 54,
    losing_trades: 31,
    win_rate: 63.53,
    profit_factor: 2.15,
    net_pnl: 14250,
    max_drawdown: 8.4,
    average_r: 1.85,
    notes: 'Clear edge during London-NY session overlap. False breakout rate rises during Fed days.',
    created_at: new Date().toISOString(),
  },
];

export const useBacktestStore = create<BacktestState>((set, get) => {
  const saved = localStorage.getItem(LOCAL_STORAGE_BACKTESTS);
  return {
    backtests: saved ? JSON.parse(saved) : SEED_BACKTESTS,
    addBacktest: (data) => {
      const newBt: BacktestRecord = {
        id: 'bt_' + Date.now(),
        user_id: 'usr_default_demo_01',
        ...data,
        created_at: new Date().toISOString(),
      };
      const updated = [newBt, ...get().backtests];
      localStorage.setItem(LOCAL_STORAGE_BACKTESTS, JSON.stringify(updated));
      set({ backtests: updated });
    },
  };
});
