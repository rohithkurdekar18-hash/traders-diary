import { create } from 'zustand';
import { WatchlistItem, GoalChallenge, BacktestRecord } from '../types/database.types';
import { getMarketCurrency } from '../lib/utils';
import { scheduleExcelSync, STORAGE_KEYS } from '../lib/excelDb';

interface WatchlistState {
  items: WatchlistItem[];
  reloadFromStorage: () => void;
  addItem: (data: Omit<WatchlistItem, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => void;
  deleteItem: (id: string) => void;
}

const SEED_WATCHLIST: WatchlistItem[] = [
  {
    id: 'wl_in_01',
    user_id: 'usr_default_demo_01',
    name: 'Indian Market Leaders',
    instrument: 'RELIANCE',
    market: 'indian_stocks',
    exchange: 'NSE',
    currency: 'INR',
    current_price: 1295.40,
    planned_entry: 1302.00,
    stop_loss: 1280.00,
    target_price: 1350.00,
    market_bias: 'bullish',
    support_level: 1275.00,
    resistance_level: 1305.00,
    notes: 'Breakout watch above 1300 psychological level on NSE.',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'wl_fx_02',
    user_id: 'usr_default_demo_01',
    name: 'Major Forex Pairs',
    instrument: 'EUR/USD',
    market: 'forex',
    exchange: 'FX',
    currency: 'USD',
    current_price: 1.0845,
    planned_entry: 1.0860,
    stop_loss: 1.0810,
    target_price: 1.0960,
    market_bias: 'bullish',
    support_level: 1.0800,
    resistance_level: 1.0900,
    notes: 'London session liquidity sweep setup.',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'wl_cr_03',
    user_id: 'usr_default_demo_01',
    name: 'Crypto Majors',
    instrument: 'ETH/USDT',
    market: 'crypto',
    exchange: 'Binance',
    currency: 'USD',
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
  {
    id: 'wl_cmd_04',
    user_id: 'usr_default_demo_01',
    name: 'Commodities',
    instrument: 'XAU/USD (GOLD)',
    market: 'commodities',
    exchange: 'COMEX',
    currency: 'USD',
    current_price: 2645.00,
    planned_entry: 2652.00,
    stop_loss: 2630.00,
    target_price: 2700.00,
    market_bias: 'strong_bullish',
    support_level: 2625.00,
    resistance_level: 2665.00,
    notes: 'Safe-haven trend continuation above 20 EMA.',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'wl_us_05',
    user_id: 'usr_default_demo_01',
    name: 'Top Tech Momentum',
    instrument: 'NVDA',
    market: 'stocks',
    exchange: 'NASDAQ',
    currency: 'USD',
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
];

export const useWatchlistStore = create<WatchlistState>((set, get) => {
  const saved = localStorage.getItem(STORAGE_KEYS.WATCHLIST);
  const initialItems = saved ? JSON.parse(saved) : SEED_WATCHLIST;
  if (!saved) {
    localStorage.setItem(STORAGE_KEYS.WATCHLIST, JSON.stringify(SEED_WATCHLIST));
  }
  return {
    items: initialItems,
    reloadFromStorage: () => {
      const latest = localStorage.getItem(STORAGE_KEYS.WATCHLIST);
      if (latest) {
        try {
          set({ items: JSON.parse(latest) });
        } catch {
          // ignore malformed JSON
        }
      }
    },
    addItem: (data) => {
      const newItem: WatchlistItem = {
        id: 'wl_' + Date.now(),
        user_id: 'usr_default_demo_01',
        ...data,
        currency: data.currency || getMarketCurrency(data.market),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      const updated = [newItem, ...get().items];
      localStorage.setItem(STORAGE_KEYS.WATCHLIST, JSON.stringify(updated));
      set({ items: updated });
      scheduleExcelSync();
    },
    deleteItem: (id) => {
      const updated = get().items.filter((i) => i.id !== id);
      localStorage.setItem(STORAGE_KEYS.WATCHLIST, JSON.stringify(updated));
      set({ items: updated });
      scheduleExcelSync();
    },
  };
});

// Goals and challenges store
interface GoalState {
  goals: GoalChallenge[];
  reloadFromStorage: () => void;
  addGoal: (data: Omit<GoalChallenge, 'id' | 'user_id' | 'created_at'>) => void;
  updateGoalProgress: (id: string, currentVal: number, status?: GoalChallenge['status']) => void;
}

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
  const saved = localStorage.getItem(STORAGE_KEYS.GOALS);
  const initialGoals = saved ? JSON.parse(saved) : SEED_GOALS;
  if (!saved) {
    localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(SEED_GOALS));
  }
  return {
    goals: initialGoals,
    reloadFromStorage: () => {
      const latest = localStorage.getItem(STORAGE_KEYS.GOALS);
      if (latest) {
        try {
          set({ goals: JSON.parse(latest) });
        } catch {
          // ignore malformed JSON
        }
      }
    },
    addGoal: (data) => {
      const newG: GoalChallenge = {
        id: 'g_' + Date.now(),
        user_id: 'usr_default_demo_01',
        ...data,
        created_at: new Date().toISOString(),
      };
      const updated = [newG, ...get().goals];
      localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(updated));
      set({ goals: updated });
      scheduleExcelSync();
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
      localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(updated));
      set({ goals: updated });
      scheduleExcelSync();
    },
  };
});

// Backtesting store
interface BacktestState {
  backtests: BacktestRecord[];
  reloadFromStorage: () => void;
  addBacktest: (data: Omit<BacktestRecord, 'id' | 'user_id' | 'created_at'>) => void;
}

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
  const saved = localStorage.getItem(STORAGE_KEYS.BACKTESTS);
  const initialBacktests = saved ? JSON.parse(saved) : SEED_BACKTESTS;
  if (!saved) {
    localStorage.setItem(STORAGE_KEYS.BACKTESTS, JSON.stringify(SEED_BACKTESTS));
  }
  return {
    backtests: initialBacktests,
    reloadFromStorage: () => {
      const latest = localStorage.getItem(STORAGE_KEYS.BACKTESTS);
      if (latest) {
        try {
          set({ backtests: JSON.parse(latest) });
        } catch {
          // ignore malformed JSON
        }
      }
    },
    addBacktest: (data) => {
      const newBt: BacktestRecord = {
        id: 'bt_' + Date.now(),
        user_id: 'usr_default_demo_01',
        ...data,
        created_at: new Date().toISOString(),
      };
      const updated = [newBt, ...get().backtests];
      localStorage.setItem(STORAGE_KEYS.BACKTESTS, JSON.stringify(updated));
      set({ backtests: updated });
      scheduleExcelSync();
    },
  };
});
