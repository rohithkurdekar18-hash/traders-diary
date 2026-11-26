import { create } from 'zustand';
import { Trade, TradeStrategy } from '../types/database.types';
import { MarketType, TradeDirection, TradeStatus, PortfolioKpis } from '../types/calculations.types';
import { calculateTradePnl, calculatePortfolioKpis } from '../lib/calculations/financialEngine';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { useAuthStore } from './authStore';

export interface TradeFilterState {
  dateRange: 'all' | 'today' | 'yesterday' | 'this_week' | 'this_month' | 'prev_month' | 'this_year' | 'custom';
  startDate?: string;
  endDate?: string;
  accountId?: string;
  market?: MarketType | 'all';
  direction?: TradeDirection | 'all';
  status?: TradeStatus | 'all';
  strategyId?: string | 'all';
  searchQuery?: string;
}

interface TradeStoreState {
  trades: Trade[];
  strategies: TradeStrategy[];
  isLoading: boolean;
  filters: TradeFilterState;
  
  // Actions
  fetchTrades: () => Promise<void>;
  fetchStrategies: () => Promise<void>;
  addTrade: (tradeData: Partial<Trade>) => Promise<Trade>;
  updateTrade: (id: string, updates: Partial<Trade>) => Promise<void>;
  deleteTrade: (id: string) => Promise<void>;
  duplicateTrade: (id: string) => Promise<Trade | null>;
  setFilters: (newFilters: Partial<TradeFilterState>) => void;
  resetFilters: () => void;
  
  // Strategy actions
  createStrategy: (data: Omit<TradeStrategy, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => Promise<TradeStrategy>;
  deleteStrategy: (id: string) => Promise<void>;
  
  // Selectors / Computations
  getFilteredTrades: () => Trade[];
  getPortfolioKpis: (initialBalance?: number) => PortfolioKpis;
}

const LOCAL_STORAGE_TRADES_KEY = 'traders_diary_trades';
const LOCAL_STORAGE_STRATEGIES_KEY = 'traders_diary_strategies';

const DEFAULT_STRATEGIES: TradeStrategy[] = [
  {
    id: 'strat_breakout_01',
    user_id: 'usr_default_demo_01',
    name: 'Opening Range Breakout (ORB)',
    market: 'stocks',
    timeframe: '5m',
    description: 'First 15-minute range breakout with surging volume above VWAP',
    entry_conditions: 'Clean candle close above 15m high on >150% average volume',
    exit_conditions: 'Trailing stop loss below previous candle low or 2R target',
    stop_loss_rules: 'Below low of breakout candle',
    target_rules: '2.0R to 3.0R partial scale-out',
    expected_rr: 2.5,
    win_rate_target: 65,
    is_active: true,
    created_at: new Date('2026-01-01').toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'strat_vwap_reversal_02',
    user_id: 'usr_default_demo_01',
    name: 'VWAP Mean Reversion',
    market: 'stocks',
    timeframe: '15m',
    description: 'Counter-trend fade at 2nd standard deviation bands back to VWAP',
    entry_conditions: 'RSI oversold/overbought at +2 std dev band',
    exit_conditions: 'Touch of middle VWAP line',
    stop_loss_rules: 'Beyond day extreme by 0.5%',
    target_rules: 'VWAP anchor line',
    expected_rr: 2.0,
    win_rate_target: 70,
    is_active: true,
    created_at: new Date('2026-01-05').toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'strat_crypto_trend_03',
    user_id: 'usr_default_demo_01',
    name: 'Crypto EMA Cross Trend-Following',
    market: 'crypto',
    timeframe: '1h',
    description: '21 EMA and 55 EMA dynamic support pullback entry in bull regime',
    entry_conditions: 'Bullish engulfing candle retesting 21 EMA',
    exit_conditions: 'Bearish divergence on 4h RSI',
    stop_loss_rules: 'Below 55 EMA swing low',
    target_rules: 'Fibonacci 1.618 extension',
    expected_rr: 3.0,
    win_rate_target: 55,
    is_active: true,
    created_at: new Date('2026-01-10').toISOString(),
    updated_at: new Date().toISOString(),
  },
];

const SEED_TRADES: Trade[] = [
  {
    id: 'tr_seed_001',
    user_id: 'usr_default_demo_01',
    account_id: 'acc_ibkr_01',
    trade_number: 101,
    symbol: 'NVDA',
    market: 'stocks',
    exchange: 'NASDAQ',
    trading_style: 'intraday',
    direction: 'long',
    strategy_id: 'strat_breakout_01',
    setup: 'ORB 15m High Breakout',
    market_condition: 'trending_up',
    status: 'closed',
    entry_date: '2026-02-10T14:35:00Z',
    exit_date: '2026-02-10T15:45:00Z',
    entry_price: 135.50,
    exit_price: 142.20,
    quantity: 150,
    contract_multiplier: 1,
    stop_loss: 132.50,
    target_price: 141.50,
    initial_risk_amount: 450,
    potential_reward_amount: 900,
    planned_rr: 2.0,
    actual_r_multiple: 2.22,
    entry_notional: 20325,
    exit_notional: 21330,
    gross_pnl: 1005,
    brokerage_fee: 4.50,
    other_charges: 1.50,
    net_pnl: 999.00,
    pnl_percentage: 4.92,
    notes: 'Great follow through after morning earnings commentary. Scaled out at 2R.',
    mistakes: [],
    lessons_learned: 'Holding winners to target pays off.',
    rating: 5,
    is_rule_followed: true,
    created_at: '2026-02-10T15:50:00Z',
    updated_at: '2026-02-10T15:50:00Z',
  },
  {
    id: 'tr_seed_002',
    user_id: 'usr_default_demo_01',
    account_id: 'acc_ibkr_01',
    trade_number: 102,
    symbol: 'TSLA',
    market: 'stocks',
    exchange: 'NASDAQ',
    trading_style: 'scalping',
    direction: 'short',
    strategy_id: 'strat_vwap_reversal_02',
    setup: 'VWAP Rejection at HOD',
    market_condition: 'ranging',
    status: 'closed',
    entry_date: '2026-02-12T15:10:00Z',
    exit_date: '2026-02-12T15:30:00Z',
    entry_price: 245.00,
    exit_price: 248.50,
    quantity: 100,
    contract_multiplier: 1,
    stop_loss: 248.00,
    target_price: 239.00,
    initial_risk_amount: 300,
    potential_reward_amount: 600,
    planned_rr: 2.0,
    actual_r_multiple: -1.18,
    entry_notional: 24500,
    exit_notional: 24850,
    gross_pnl: -350,
    brokerage_fee: 3.50,
    other_charges: 1.00,
    net_pnl: -354.50,
    pnl_percentage: -1.45,
    notes: 'Sudden headline pump triggered stop loss with slippage.',
    mistakes: ['Trade against overall market trend'],
    lessons_learned: 'Check market breadth before fading high of day.',
    rating: 3,
    is_rule_followed: true,
    created_at: '2026-02-12T15:35:00Z',
    updated_at: '2026-02-12T15:35:00Z',
  },
  {
    id: 'tr_seed_003',
    user_id: 'usr_default_demo_01',
    account_id: 'acc_ibkr_01',
    trade_number: 103,
    symbol: 'AAPL',
    market: 'options',
    exchange: 'CBOE',
    trading_style: 'swing',
    direction: 'long',
    strategy_id: 'strat_breakout_01',
    setup: 'Bull Call Spread Weekly',
    market_condition: 'trending_up',
    status: 'closed',
    entry_date: '2026-02-15T16:00:00Z',
    exit_date: '2026-02-18T16:00:00Z',
    entry_price: 3.20,
    exit_price: 6.80,
    quantity: 5,
    contract_multiplier: 100,
    stop_loss: 1.80,
    target_price: 6.50,
    initial_risk_amount: 700,
    potential_reward_amount: 1650,
    planned_rr: 2.36,
    actual_r_multiple: 2.54,
    entry_notional: 1600,
    exit_notional: 3400,
    gross_pnl: 1800,
    brokerage_fee: 15.00,
    other_charges: 4.00,
    net_pnl: 1781.00,
    pnl_percentage: 111.31,
    notes: 'Clean continuation over 230 resistance. Exited near max profit.',
    mistakes: [],
    lessons_learned: 'Options leverage works smoothly when trend aligns with volume.',
    rating: 5,
    is_rule_followed: true,
    created_at: '2026-02-18T16:15:00Z',
    updated_at: '2026-02-18T16:15:00Z',
  },
  {
    id: 'tr_seed_004',
    user_id: 'usr_default_demo_01',
    account_id: 'acc_binance_02',
    trade_number: 104,
    symbol: 'BTC/USDT',
    market: 'crypto',
    exchange: 'Binance',
    trading_style: 'swing',
    direction: 'long',
    strategy_id: 'strat_crypto_trend_03',
    setup: '21 EMA Bounce',
    market_condition: 'trending_up',
    status: 'closed',
    entry_date: '2026-02-20T08:00:00Z',
    exit_date: '2026-02-22T18:00:00Z',
    entry_price: 92400,
    exit_price: 97800,
    quantity: 0.25,
    contract_multiplier: 1,
    stop_loss: 90500,
    target_price: 98000,
    initial_risk_amount: 475,
    potential_reward_amount: 1400,
    planned_rr: 2.95,
    actual_r_multiple: 2.81,
    entry_notional: 23100,
    exit_notional: 24450,
    gross_pnl: 1350,
    brokerage_fee: 12.00,
    other_charges: 3.50,
    net_pnl: 1334.50,
    pnl_percentage: 5.78,
    notes: 'Weekend liquidity push tested all-time highs.',
    mistakes: [],
    lessons_learned: 'Trailing stop on 4h candle closes locked in solid gains.',
    rating: 5,
    is_rule_followed: true,
    created_at: '2026-02-22T18:30:00Z',
    updated_at: '2026-02-22T18:30:00Z',
  },
  {
    id: 'tr_seed_005',
    user_id: 'usr_default_demo_01',
    account_id: 'acc_ibkr_01',
    trade_number: 105,
    symbol: 'SPY',
    market: 'options',
    exchange: 'CBOE',
    trading_style: 'intraday',
    direction: 'short',
    strategy_id: 'strat_vwap_reversal_02',
    setup: '0DTE Put Scalp',
    market_condition: 'volatile',
    status: 'open',
    entry_date: '2026-02-25T14:30:00Z',
    entry_price: 2.10,
    quantity: 8,
    contract_multiplier: 100,
    stop_loss: 1.40,
    target_price: 3.60,
    initial_risk_amount: 560,
    potential_reward_amount: 1200,
    planned_rr: 2.14,
    entry_notional: 1680,
    gross_pnl: 0,
    brokerage_fee: 8.00,
    other_charges: 2.00,
    net_pnl: -10.00,
    pnl_percentage: 0,
    notes: 'Active intraday position tracking market reaction to FOMC minutes.',
    mistakes: [],
    rating: 4,
    is_rule_followed: true,
    created_at: '2026-02-25T14:35:00Z',
    updated_at: '2026-02-25T14:35:00Z',
  },
];

const DEFAULT_FILTERS: TradeFilterState = {
  dateRange: 'all',
  accountId: 'all',
  market: 'all',
  direction: 'all',
  status: 'all',
  strategyId: 'all',
  searchQuery: '',
};

export const useTradeStore = create<TradeStoreState>((set, get) => ({
  trades: [],
  strategies: [],
  isLoading: false,
  filters: DEFAULT_FILTERS,

  fetchTrades: async () => {
    set({ isLoading: true });
    const user = useAuthStore.getState().user;
    if (!user) {
      set({ trades: [], isLoading: false });
      return;
    }

    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('trades')
        .select('*')
        .eq('user_id', user.id)
        .order('entry_date', { ascending: false });

      if (!error && data) {
        set({ trades: data, isLoading: false });
        return;
      }
    }

    // Local storage fallback
    const saved = localStorage.getItem(LOCAL_STORAGE_TRADES_KEY);
    let trades: Trade[] = SEED_TRADES;
    if (saved) {
      try {
        trades = JSON.parse(saved);
      } catch {
        trades = SEED_TRADES;
      }
    } else {
      localStorage.setItem(LOCAL_STORAGE_TRADES_KEY, JSON.stringify(SEED_TRADES));
    }

    set({ trades, isLoading: false });
  },

  fetchStrategies: async () => {
    const user = useAuthStore.getState().user;
    if (isSupabaseConfigured && user) {
      const { data } = await supabase
        .from('strategies')
        .select('*')
        .eq('user_id', user.id);
      if (data) {
        set({ strategies: data });
        return;
      }
    }

    const saved = localStorage.getItem(LOCAL_STORAGE_STRATEGIES_KEY);
    let strategies = DEFAULT_STRATEGIES;
    if (saved) {
      try {
        strategies = JSON.parse(saved);
      } catch {
        strategies = DEFAULT_STRATEGIES;
      }
    } else {
      localStorage.setItem(LOCAL_STORAGE_STRATEGIES_KEY, JSON.stringify(DEFAULT_STRATEGIES));
    }
    set({ strategies });
  },

  addTrade: async (tradeData) => {
    const user = useAuthStore.getState().user;
    const userId = user?.id || 'usr_default_demo_01';

    // Calculate financials strictly with Financial Calculation Engine
    const calc = calculateTradePnl({
      direction: tradeData.direction || 'long',
      market: tradeData.market || 'stocks',
      entryPrice: tradeData.entry_price || 0,
      exitPrice: tradeData.exit_price,
      quantity: tradeData.quantity || 1,
      contractMultiplier: tradeData.contract_multiplier || 1,
      stopLoss: tradeData.stop_loss,
      targetPrice: tradeData.target_price,
      brokerageFee: tradeData.brokerage_fee || 0,
      otherCharges: tradeData.other_charges || 0,
    });

    const newTrade: Trade = {
      id: 'tr_' + Date.now(),
      user_id: userId,
      account_id: tradeData.account_id || 'acc_ibkr_01',
      trade_number: get().trades.length + 101,
      symbol: (tradeData.symbol || '').toUpperCase().trim(),
      market: tradeData.market || 'stocks',
      exchange: tradeData.exchange || 'NYSE',
      trading_style: tradeData.trading_style || 'intraday',
      direction: tradeData.direction || 'long',
      strategy_id: tradeData.strategy_id,
      setup: tradeData.setup || '',
      market_condition: tradeData.market_condition,
      status: tradeData.status || (tradeData.exit_price ? 'closed' : 'open'),
      entry_date: tradeData.entry_date || new Date().toISOString(),
      exit_date: tradeData.exit_date,
      entry_price: tradeData.entry_price || 0,
      exit_price: tradeData.exit_price,
      quantity: tradeData.quantity || 1,
      contract_multiplier: tradeData.contract_multiplier || 1,
      stop_loss: tradeData.stop_loss,
      target_price: tradeData.target_price,
      initial_risk_amount: calc.initialRiskAmount,
      potential_reward_amount: calc.potentialRewardAmount,
      planned_rr: calc.plannedRR,
      actual_r_multiple: calc.actualRMultiple,
      entry_notional: calc.entryNotional,
      exit_notional: calc.exitNotional,
      gross_pnl: calc.grossPnl,
      brokerage_fee: tradeData.brokerage_fee || 0,
      other_charges: tradeData.other_charges || 0,
      net_pnl: calc.netPnl,
      pnl_percentage: calc.pnlPercentage,
      market_metadata: tradeData.market_metadata || {},
      notes: tradeData.notes || '',
      mistakes: tradeData.mistakes || [],
      lessons_learned: tradeData.lessons_learned || '',
      rating: tradeData.rating || 5,
      is_rule_followed: tradeData.is_rule_followed !== false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured && user) {
      const { data, error } = await supabase
        .from('trades')
        .insert([newTrade])
        .select()
        .single();
      if (!error && data) {
        set((state) => ({ trades: [data, ...state.trades] }));
        return data;
      }
    }

    const updated = [newTrade, ...get().trades];
    localStorage.setItem(LOCAL_STORAGE_TRADES_KEY, JSON.stringify(updated));
    set({ trades: updated });
    return newTrade;
  },

  updateTrade: async (id, updates) => {
    const existing = get().trades.find((t) => t.id === id);
    if (!existing) return;

    const merged = { ...existing, ...updates };
    // Recalculate financials
    const calc = calculateTradePnl({
      direction: merged.direction,
      market: merged.market,
      entryPrice: merged.entry_price,
      exitPrice: merged.exit_price,
      quantity: merged.quantity,
      contractMultiplier: merged.contract_multiplier,
      stopLoss: merged.stop_loss,
      targetPrice: merged.target_price,
      brokerageFee: merged.brokerage_fee,
      otherCharges: merged.other_charges,
    });

    const updatedTrade: Trade = {
      ...merged,
      initial_risk_amount: calc.initialRiskAmount,
      potential_reward_amount: calc.potentialRewardAmount,
      planned_rr: calc.plannedRR,
      actual_r_multiple: calc.actualRMultiple,
      entry_notional: calc.entryNotional,
      exit_notional: calc.exitNotional,
      gross_pnl: calc.grossPnl,
      net_pnl: calc.netPnl,
      pnl_percentage: calc.pnlPercentage,
      status: merged.exit_price ? 'closed' : merged.status,
      updated_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured) {
      await supabase.from('trades').update(updatedTrade).eq('id', id);
    }

    const newTrades = get().trades.map((t) => (t.id === id ? updatedTrade : t));
    localStorage.setItem(LOCAL_STORAGE_TRADES_KEY, JSON.stringify(newTrades));
    set({ trades: newTrades });
  },

  deleteTrade: async (id) => {
    if (isSupabaseConfigured) {
      await supabase.from('trades').delete().eq('id', id);
    }
    const newTrades = get().trades.filter((t) => t.id !== id);
    localStorage.setItem(LOCAL_STORAGE_TRADES_KEY, JSON.stringify(newTrades));
    set({ trades: newTrades });
  },

  duplicateTrade: async (id) => {
    const trade = get().trades.find((t) => t.id === id);
    if (!trade) return null;
    const { id: _oldId, trade_number: _tn, created_at: _ca, updated_at: _ua, ...rest } = trade;
    return await get().addTrade({
      ...rest,
      status: 'open',
      exit_price: undefined,
      exit_date: undefined,
      entry_date: new Date().toISOString(),
      notes: `Duplicated from trade #${trade.trade_number}: ${trade.notes || ''}`,
    });
  },

  setFilters: (newFilters) => {
    set((state) => ({ filters: { ...state.filters, ...newFilters } }));
  },

  resetFilters: () => {
    set({ filters: DEFAULT_FILTERS });
  },

  createStrategy: async (data) => {
    const user = useAuthStore.getState().user;
    const newStrat: TradeStrategy = {
      id: 'strat_' + Date.now(),
      user_id: user?.id || 'usr_default_demo_01',
      ...data,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured && user) {
      const { data: created } = await supabase.from('strategies').insert([newStrat]).select().single();
      if (created) {
        set((state) => ({ strategies: [...state.strategies, created] }));
        return created;
      }
    }

    const updated = [...get().strategies, newStrat];
    localStorage.setItem(LOCAL_STORAGE_STRATEGIES_KEY, JSON.stringify(updated));
    set({ strategies: updated });
    return newStrat;
  },

  deleteStrategy: async (id) => {
    if (isSupabaseConfigured) {
      await supabase.from('strategies').delete().eq('id', id);
    }
    const updated = get().strategies.filter((s) => s.id !== id);
    localStorage.setItem(LOCAL_STORAGE_STRATEGIES_KEY, JSON.stringify(updated));
    set({ strategies: updated });
  },

  getFilteredTrades: () => {
    const { trades, filters } = get();
    return trades.filter((trade) => {
      // Account filter
      if (filters.accountId && filters.accountId !== 'all' && trade.account_id !== filters.accountId) {
        return false;
      }
      // Market filter
      if (filters.market && filters.market !== 'all' && trade.market !== filters.market) {
        return false;
      }
      // Direction filter
      if (filters.direction && filters.direction !== 'all' && trade.direction !== filters.direction) {
        return false;
      }
      // Status filter
      if (filters.status && filters.status !== 'all' && trade.status !== filters.status) {
        return false;
      }
      // Strategy filter
      if (filters.strategyId && filters.strategyId !== 'all' && trade.strategy_id !== filters.strategyId) {
        return false;
      }
      // Search query filter (symbol, setup, notes)
      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase();
        const matchesSymbol = trade.symbol.toLowerCase().includes(query);
        const matchesSetup = trade.setup?.toLowerCase().includes(query);
        const matchesNotes = trade.notes?.toLowerCase().includes(query);
        if (!matchesSymbol && !matchesSetup && !matchesNotes) return false;
      }

      // Date range filter
      if (filters.dateRange !== 'all') {
        const tradeDate = new Date(trade.entry_date);
        const now = new Date();
        now.setHours(23, 59, 59, 999);

        if (filters.dateRange === 'today') {
          const startOfToday = new Date();
          startOfToday.setHours(0, 0, 0, 0);
          if (tradeDate < startOfToday || tradeDate > now) return false;
        } else if (filters.dateRange === 'yesterday') {
          const startOfYesterday = new Date();
          startOfYesterday.setDate(startOfYesterday.getDate() - 1);
          startOfYesterday.setHours(0, 0, 0, 0);
          const endOfYesterday = new Date(startOfYesterday);
          endOfYesterday.setHours(23, 59, 59, 999);
          if (tradeDate < startOfYesterday || tradeDate > endOfYesterday) return false;
        } else if (filters.dateRange === 'this_week') {
          const startOfWeek = new Date();
          const day = startOfWeek.getDay();
          const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1); // Monday
          startOfWeek.setDate(diff);
          startOfWeek.setHours(0, 0, 0, 0);
          if (tradeDate < startOfWeek) return false;
        } else if (filters.dateRange === 'this_month') {
          const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
          if (tradeDate < startOfMonth) return false;
        } else if (filters.dateRange === 'prev_month') {
          const startOfPrevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
          const endOfPrevMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
          if (tradeDate < startOfPrevMonth || tradeDate > endOfPrevMonth) return false;
        } else if (filters.dateRange === 'this_year') {
          const startOfYear = new Date(now.getFullYear(), 0, 1);
          if (tradeDate < startOfYear) return false;
        } else if (filters.dateRange === 'custom') {
          if (filters.startDate && tradeDate < new Date(filters.startDate)) return false;
          if (filters.endDate && tradeDate > new Date(filters.endDate + 'T23:59:59')) return false;
        }
      }

      return true;
    });
  },

  getPortfolioKpis: (initialBalance: number = 50000) => {
    const filteredTrades = get().getFilteredTrades();
    return calculatePortfolioKpis(filteredTrades, initialBalance);
  },
}));
