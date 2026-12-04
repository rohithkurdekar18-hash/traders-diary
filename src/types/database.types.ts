import { MarketType, TradeDirection, TradeStatus, TradingStyle, MarketCondition } from './calculations.types';

export interface UserProfile {
  id: string;
  display_name: string;
  country: string;
  timezone: string;
  base_currency: string;
  experience_level: 'beginner' | 'intermediate' | 'advanced' | 'professional';
  markets_traded: MarketType[];
  avatar_url?: string;
  bio?: string;
  theme: 'dark' | 'light' | 'system';
  risk_per_trade_pct: number;
  max_daily_loss: number;
  max_weekly_loss: number;
  max_open_positions: number;
  max_daily_trades: number;
  is_onboarded: boolean;
  created_at: string;
  updated_at: string;
}

export interface TradingAccount {
  id: string;
  user_id: string;
  account_name: string;
  broker: string;
  account_type: 'trading' | 'margin' | 'cash' | 'investing' | 'prop_firm' | 'demo';
  initial_balance: number;
  current_balance: number;
  currency: string;
  is_default: boolean;
  is_archived: boolean;
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface TradeStrategy {
  id: string;
  user_id: string;
  name: string;
  market?: MarketType;
  timeframe?: string;
  description?: string;
  entry_conditions?: string;
  exit_conditions?: string;
  stop_loss_rules?: string;
  target_rules?: string;
  expected_rr?: number;
  win_rate_target?: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface TradeLeg {
  id: string;
  trade_id: string;
  leg_type: 'call' | 'put' | 'stock' | 'future';
  strike_price?: number;
  expiry_date?: string;
  action: 'buy_to_open' | 'sell_to_open' | 'buy_to_close' | 'sell_to_close';
  quantity: number;
  price: number;
  delta?: number;
  gamma?: number;
  theta?: number;
  vega?: number;
  created_at: string;
}

export interface TradeExecution {
  id: string;
  trade_id: string;
  execution_type: 'entry' | 'exit' | 'scale_in' | 'partial_exit';
  price: number;
  quantity: number;
  fee: number;
  timestamp: string;
  notes?: string;
}

export interface TradeScreenshot {
  id: string;
  trade_id: string;
  file_path: string;
  file_name: string;
  caption?: string;
  tag: 'higher_timeframe' | 'entry_trigger' | 'exit_fill' | 'mistake_review' | 'general';
  created_at: string;
}

export interface Trade {
  id: string;
  user_id: string;
  account_id: string;
  trade_number?: number;
  symbol: string;
  market: MarketType;
  exchange?: string;
  trading_style: TradingStyle;
  direction: TradeDirection;
  strategy_id?: string;
  setup?: string;
  market_condition?: MarketCondition;
  
  status: TradeStatus;
  entry_date: string;
  exit_date?: string;
  
  entry_price: number;
  exit_price?: number;
  quantity: number;
  contract_multiplier: number;
  
  stop_loss?: number;
  target_price?: number;
  initial_risk_amount?: number;
  potential_reward_amount?: number;
  planned_rr?: number;
  actual_r_multiple?: number;
  
  entry_notional: number;
  exit_notional?: number;
  gross_pnl: number;
  brokerage_fee: number;
  other_charges: number;
  net_pnl: number;
  pnl_percentage: number;
  
  market_metadata?: Record<string, any>;
  
  notes?: string;
  mistakes: string[];
  lessons_learned?: string;
  rating?: number; // 1-5
  is_rule_followed: boolean;
  
  created_at: string;
  updated_at: string;
  
  // Relations when joined
  strategy?: TradeStrategy;
  account?: TradingAccount;
  executions?: TradeExecution[];
  screenshots?: TradeScreenshot[];
}

export interface PsychologyRecord {
  id: string;
  user_id: string;
  trade_id?: string;
  entry_date: string;
  mood_before?: 'confident' | 'neutral' | 'anxious' | 'excited' | 'fearful' | 'distracted';
  mood_after?: 'satisfied' | 'frustrated' | 'calm' | 'euphoric' | 'regretful' | 'relieved';
  confidence_level: number; // 1-10
  fear_level: number;
  greed_level: number;
  fomo_level: number;
  stress_level: number;
  discipline_level: number;
  revenge_trade: boolean;
  overtraded: boolean;
  rule_violations: string[];
  daily_reflection?: string;
  created_at: string;
}

export interface JournalEntry {
  id: string;
  user_id: string;
  date: string;
  title: string;
  content: string;
  daily_discipline_score: number; // 1-100
  market_sentiment?: 'bullish' | 'bearish' | 'neutral' | 'volatile';
  key_lessons?: string;
  plan_for_tomorrow?: string;
  created_at: string;
  updated_at: string;
}

export interface WatchlistItem {
  id: string;
  user_id: string;
  name: string;
  instrument: string;
  market: MarketType;
  exchange?: string;
  currency?: 'INR' | 'USD';
  current_price?: number;
  planned_entry?: number;
  stop_loss?: number;
  target_price?: number;
  market_bias?: 'strong_bullish' | 'bullish' | 'neutral' | 'bearish' | 'strong_bearish';
  notes?: string;
  support_level?: number;
  resistance_level?: number;
  created_at: string;
  updated_at: string;
}

export interface PortfolioHolding {
  id: string;
  user_id: string;
  account_id: string;
  symbol: string;
  name?: string;
  asset_class: 'stocks' | 'etf' | 'crypto' | 'bond' | 'mutual_fund' | 'real_estate';
  sector?: string;
  quantity: number;
  average_buy_price: number;
  current_price: number;
  invested_amount: number;
  current_valuation: number;
  unrealized_pnl: number;
  realized_pnl: number;
  total_dividends: number;
  investment_thesis?: string;
  target_allocation_pct?: number;
  created_at: string;
  updated_at: string;
}

export interface GoalChallenge {
  id: string;
  user_id: string;
  title: string;
  category: 'risk_discipline' | 'journaling' | 'profitability' | 'consistency' | 'psychology';
  target_value: number;
  current_value: number;
  unit: string;
  deadline?: string;
  status: 'in_progress' | 'achieved' | 'failed' | 'paused';
  notes?: string;
  created_at: string;
}

export interface BacktestRecord {
  id: string;
  user_id: string;
  strategy_id?: string;
  title: string;
  instrument: string;
  timeframe: string;
  period_start: string;
  period_end: string;
  total_trades: number;
  winning_trades: number;
  losing_trades: number;
  win_rate: number;
  profit_factor: number;
  net_pnl: number;
  max_drawdown: number;
  average_r: number;
  notes?: string;
  created_at: string;
}

export interface SubscriptionInfo {
  id: string;
  user_id: string;
  plan: 'free' | 'pro' | 'elite';
  status: 'active' | 'past_due' | 'canceled' | 'trialing';
  current_period_start: string;
  current_period_end?: string;
  cancel_at_period_end: boolean;
}

export interface AppNotification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'risk_alert' | 'achievement' | 'reminder';
  is_read: boolean;
  link?: string;
  created_at: string;
}
