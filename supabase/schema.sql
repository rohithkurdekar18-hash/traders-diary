-- ============================================================================
-- TRADER'S DIARY - COMPREHENSIVE PRODUCTION SUPABASE SCHEMA WITH RLS
-- ============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    display_name TEXT,
    country TEXT DEFAULT 'US',
    timezone TEXT DEFAULT 'UTC',
    base_currency TEXT DEFAULT 'USD',
    experience_level TEXT DEFAULT 'intermediate' CHECK (experience_level IN ('beginner', 'intermediate', 'advanced', 'professional')),
    markets_traded TEXT[] DEFAULT ARRAY['stocks', 'options']::TEXT[],
    avatar_url TEXT,
    bio TEXT,
    theme TEXT DEFAULT 'dark' CHECK (theme IN ('dark', 'light', 'system')),
    risk_per_trade_pct NUMERIC(5, 2) DEFAULT 1.00,
    max_daily_loss NUMERIC(15, 2) DEFAULT 500.00,
    max_weekly_loss NUMERIC(15, 2) DEFAULT 1500.00,
    max_open_positions INTEGER DEFAULT 5,
    max_daily_trades INTEGER DEFAULT 10,
    is_onboarded BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- 2. ACCOUNTS
CREATE TABLE IF NOT EXISTS public.accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    account_name TEXT NOT NULL,
    broker TEXT NOT NULL,
    account_type TEXT DEFAULT 'trading' CHECK (account_type IN ('trading', 'margin', 'cash', 'investing', 'prop_firm', 'demo')),
    initial_balance NUMERIC(15, 2) NOT NULL DEFAULT 10000.00,
    current_balance NUMERIC(15, 2) NOT NULL DEFAULT 10000.00,
    currency TEXT NOT NULL DEFAULT 'USD',
    is_default BOOLEAN DEFAULT FALSE,
    is_archived BOOLEAN DEFAULT FALSE,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- 3. MARKETS
CREATE TABLE IF NOT EXISTS public.markets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code TEXT UNIQUE NOT NULL, -- 'stocks', 'options', 'futures', 'forex', 'crypto', 'commodities'
    name TEXT NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE
);

-- 4. STRATEGIES
CREATE TABLE IF NOT EXISTS public.strategies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    market TEXT DEFAULT 'stocks',
    timeframe TEXT DEFAULT '15m',
    description TEXT,
    entry_conditions TEXT,
    exit_conditions TEXT,
    stop_loss_rules TEXT,
    target_rules TEXT,
    expected_rr NUMERIC(5, 2) DEFAULT 2.00,
    win_rate_target NUMERIC(5, 2) DEFAULT 60.00,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- 5. TRADES
CREATE TABLE IF NOT EXISTS public.trades (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    account_id UUID NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
    trade_number SERIAL,
    symbol TEXT NOT NULL,
    market TEXT NOT NULL CHECK (market IN ('stocks', 'options', 'futures', 'forex', 'crypto', 'commodities', 'investing')),
    exchange TEXT,
    trading_style TEXT NOT NULL CHECK (trading_style IN ('scalping', 'intraday', 'swing', 'positional', 'long_term')),
    direction TEXT NOT NULL CHECK (direction IN ('long', 'short')),
    strategy_id UUID REFERENCES public.strategies(id) ON DELETE SET NULL,
    setup TEXT,
    market_condition TEXT CHECK (market_condition IN ('trending_up', 'trending_down', 'ranging', 'volatile', 'consolidation')),
    
    -- Status and timing
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed', 'cancelled', 'breakeven')),
    entry_date TIMESTAMPTZ NOT NULL,
    exit_date TIMESTAMPTZ,
    
    -- Execution prices & sizing
    entry_price NUMERIC(18, 6) NOT NULL,
    exit_price NUMERIC(18, 6),
    quantity NUMERIC(18, 6) NOT NULL,
    contract_multiplier NUMERIC(12, 4) DEFAULT 1.0,
    
    -- Risk management
    stop_loss NUMERIC(18, 6),
    target_price NUMERIC(18, 6),
    initial_risk_amount NUMERIC(15, 2),
    potential_reward_amount NUMERIC(15, 2),
    planned_rr NUMERIC(8, 2),
    actual_r_multiple NUMERIC(8, 2),
    
    -- Financial outcomes
    entry_notional NUMERIC(18, 4),
    exit_notional NUMERIC(18, 4),
    gross_pnl NUMERIC(15, 2) DEFAULT 0.00,
    brokerage_fee NUMERIC(12, 2) DEFAULT 0.00,
    other_charges NUMERIC(12, 2) DEFAULT 0.00,
    net_pnl NUMERIC(15, 2) DEFAULT 0.00,
    pnl_percentage NUMERIC(8, 4) DEFAULT 0.00,
    
    -- Market specific json payload for extra fields (Greeks, Pip, Leverages, Funding)
    market_metadata JSONB DEFAULT '{}'::jsonb,
    
    -- Journaling & Analysis
    notes TEXT,
    mistakes TEXT[] DEFAULT ARRAY[]::TEXT[],
    lessons_learned TEXT,
    rating INTEGER CHECK (rating BETWEEN 1 AND 5),
    is_rule_followed BOOLEAN DEFAULT TRUE,
    
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- 6. EXECUTIONS (Partial fills / multi-fills for a trade)
CREATE TABLE IF NOT EXISTS public.executions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    trade_id UUID NOT NULL REFERENCES public.trades(id) ON DELETE CASCADE,
    execution_type TEXT NOT NULL CHECK (execution_type IN ('entry', 'exit', 'scale_in', 'partial_exit')),
    price NUMERIC(18, 6) NOT NULL,
    quantity NUMERIC(18, 6) NOT NULL,
    fee NUMERIC(12, 2) DEFAULT 0.00,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc', NOW()),
    notes TEXT
);

-- 7. TRADE LEGS (For multi-leg options & spread orders)
CREATE TABLE IF NOT EXISTS public.trade_legs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    trade_id UUID NOT NULL REFERENCES public.trades(id) ON DELETE CASCADE,
    leg_type TEXT CHECK (leg_type IN ('call', 'put', 'stock', 'future')),
    strike_price NUMERIC(18, 6),
    expiry_date DATE,
    action TEXT CHECK (action IN ('buy_to_open', 'sell_to_open', 'buy_to_close', 'sell_to_close')),
    quantity NUMERIC(18, 6) NOT NULL,
    price NUMERIC(18, 6) NOT NULL,
    delta NUMERIC(8, 4),
    gamma NUMERIC(8, 4),
    theta NUMERIC(8, 4),
    vega NUMERIC(8, 4),
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- 8. PSYCHOLOGY RECORDS
CREATE TABLE IF NOT EXISTS public.psychology_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    trade_id UUID REFERENCES public.trades(id) ON DELETE SET NULL,
    entry_date DATE NOT NULL,
    mood_before TEXT CHECK (mood_before IN ('confident', 'neutral', 'anxious', 'excited', 'fearful', 'distracted')),
    mood_after TEXT CHECK (mood_after IN ('satisfied', 'frustrated', 'calm', 'euphoric', 'regretful', 'relieved')),
    confidence_level INTEGER CHECK (confidence_level BETWEEN 1 AND 10),
    fear_level INTEGER CHECK (fear_level BETWEEN 1 AND 10),
    greed_level INTEGER CHECK (greed_level BETWEEN 1 AND 10),
    fomo_level INTEGER CHECK (fomo_level BETWEEN 1 AND 10),
    stress_level INTEGER CHECK (stress_level BETWEEN 1 AND 10),
    discipline_level INTEGER CHECK (discipline_level BETWEEN 1 AND 10),
    revenge_trade BOOLEAN DEFAULT FALSE,
    overtraded BOOLEAN DEFAULT FALSE,
    rule_violations TEXT[] DEFAULT ARRAY[]::TEXT[],
    daily_reflection TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- 9. JOURNAL ENTRIES (Daily general reflections)
CREATE TABLE IF NOT EXISTS public.journal_entries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    daily_discipline_score INTEGER CHECK (daily_discipline_score BETWEEN 1 AND 100),
    market_sentiment TEXT CHECK (market_sentiment IN ('bullish', 'bearish', 'neutral', 'volatile')),
    key_lessons TEXT,
    plan_for_tomorrow TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
    UNIQUE(user_id, date)
);

-- 10. SCREENSHOTS & ATTACHMENTS
CREATE TABLE IF NOT EXISTS public.screenshots (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    trade_id UUID REFERENCES public.trades(id) ON DELETE CASCADE,
    file_path TEXT NOT NULL,
    file_name TEXT NOT NULL,
    file_type TEXT,
    caption TEXT,
    tag TEXT CHECK (tag IN ('higher_timeframe', 'entry_trigger', 'exit_fill', 'mistake_review', 'general')),
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- 11. WATCHLISTS
CREATE TABLE IF NOT EXISTS public.watchlists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    instrument TEXT NOT NULL,
    market TEXT NOT NULL,
    exchange TEXT,
    current_price NUMERIC(18, 6),
    planned_entry NUMERIC(18, 6),
    stop_loss NUMERIC(18, 6),
    target_price NUMERIC(18, 6),
    market_bias TEXT CHECK (market_bias IN ('strong_bullish', 'bullish', 'neutral', 'bearish', 'strong_bearish')),
    notes TEXT,
    support_level NUMERIC(18, 6),
    resistance_level NUMERIC(18, 6),
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- 12. HOLDINGS (Long term investments portfolio)
CREATE TABLE IF NOT EXISTS public.holdings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    account_id UUID NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
    symbol TEXT NOT NULL,
    name TEXT,
    asset_class TEXT DEFAULT 'stocks' CHECK (asset_class IN ('stocks', 'etf', 'crypto', 'bond', 'mutual_fund', 'real_estate')),
    sector TEXT,
    quantity NUMERIC(18, 6) NOT NULL,
    average_buy_price NUMERIC(18, 6) NOT NULL,
    current_price NUMERIC(18, 6) NOT NULL,
    invested_amount NUMERIC(18, 4) NOT NULL,
    current_valuation NUMERIC(18, 4) NOT NULL,
    unrealized_pnl NUMERIC(18, 4) NOT NULL,
    realized_pnl NUMERIC(18, 4) DEFAULT 0.00,
    total_dividends NUMERIC(18, 4) DEFAULT 0.00,
    investment_thesis TEXT,
    target_allocation_pct NUMERIC(5, 2),
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- 13. TRANSACTIONS (Cash flows: Deposits, Withdrawals, Dividends, Interest)
CREATE TABLE IF NOT EXISTS public.transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    account_id UUID NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('deposit', 'withdrawal', 'dividend', 'interest', 'fee_adjustment', 'transfer')),
    amount NUMERIC(15, 2) NOT NULL,
    currency TEXT DEFAULT 'USD',
    transaction_date TIMESTAMPTZ NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- 14. GOALS & CHALLENGES
CREATE TABLE IF NOT EXISTS public.goals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    category TEXT CHECK (category IN ('risk_discipline', 'journaling', 'profitability', 'consistency', 'psychology')),
    target_value NUMERIC(12, 2),
    current_value NUMERIC(12, 2) DEFAULT 0,
    unit TEXT, -- '%', 'USD', 'trades', 'days'
    deadline DATE,
    status TEXT DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'achieved', 'failed', 'paused')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- 15. BACKTESTING EXPERIMENTS
CREATE TABLE IF NOT EXISTS public.backtests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    strategy_id UUID REFERENCES public.strategies(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    instrument TEXT NOT NULL,
    timeframe TEXT NOT NULL,
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    total_trades INTEGER NOT NULL DEFAULT 0,
    winning_trades INTEGER NOT NULL DEFAULT 0,
    losing_trades INTEGER NOT NULL DEFAULT 0,
    win_rate NUMERIC(5, 2) DEFAULT 0.00,
    profit_factor NUMERIC(8, 2) DEFAULT 0.00,
    net_pnl NUMERIC(15, 2) DEFAULT 0.00,
    max_drawdown NUMERIC(8, 2) DEFAULT 0.00,
    average_r NUMERIC(8, 2) DEFAULT 0.00,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- 16. SUBSCRIPTIONS & PLANS
CREATE TABLE IF NOT EXISTS public.subscriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    plan TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'pro', 'elite')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'past_due', 'canceled', 'trialing')),
    current_period_start TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()),
    current_period_end TIMESTAMPTZ,
    cancel_at_period_end BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- 17. NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT DEFAULT 'info' CHECK (type IN ('info', 'warning', 'risk_alert', 'achievement', 'reminder')),
    is_read BOOLEAN DEFAULT FALSE,
    link TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- 18. AUDIT LOGS
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    resource_type TEXT NOT NULL,
    resource_id UUID,
    details JSONB DEFAULT '{}'::jsonb,
    ip_address TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- ============================================================================
-- INDEXES FOR MAXIMUM QUERY PERFORMANCE
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_trades_user_id ON public.trades(user_id);
CREATE INDEX IF NOT EXISTS idx_trades_account_id ON public.trades(account_id);
CREATE INDEX IF NOT EXISTS idx_trades_entry_date ON public.trades(entry_date);
CREATE INDEX IF NOT EXISTS idx_trades_status ON public.trades(status);
CREATE INDEX IF NOT EXISTS idx_trades_market ON public.trades(market);
CREATE INDEX IF NOT EXISTS idx_trades_strategy_id ON public.trades(strategy_id);
CREATE INDEX IF NOT EXISTS idx_executions_trade_id ON public.executions(trade_id);
CREATE INDEX IF NOT EXISTS idx_trade_legs_trade_id ON public.trade_legs(trade_id);
CREATE INDEX IF NOT EXISTS idx_psychology_user_id ON public.psychology_records(user_id);
CREATE INDEX IF NOT EXISTS idx_journal_user_date ON public.journal_entries(user_id, date);
CREATE INDEX IF NOT EXISTS idx_holdings_user_id ON public.holdings(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_user_account ON public.transactions(user_id, account_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id, is_read);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES - STRICT MULTI-TENANT ISOLATION
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.strategies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trades ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.executions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trade_legs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.psychology_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.screenshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.watchlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.holdings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.backtests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Profiles: Users can view and edit only their own profile
CREATE POLICY "Users can manage own profile" ON public.profiles
    FOR ALL USING (auth.uid() = id);

-- Accounts: Users can manage only their own accounts
CREATE POLICY "Users can manage own accounts" ON public.accounts
    FOR ALL USING (auth.uid() = user_id);

-- Strategies
CREATE POLICY "Users can manage own strategies" ON public.strategies
    FOR ALL USING (auth.uid() = user_id);

-- Trades
CREATE POLICY "Users can manage own trades" ON public.trades
    FOR ALL USING (auth.uid() = user_id);

-- Executions: User must own the trade
CREATE POLICY "Users can manage own executions" ON public.executions
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.trades
            WHERE public.trades.id = executions.trade_id
            AND public.trades.user_id = auth.uid()
        )
    );

-- Trade Legs: User must own the trade
CREATE POLICY "Users can manage own trade legs" ON public.trade_legs
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.trades
            WHERE public.trades.id = trade_legs.trade_id
            AND public.trades.user_id = auth.uid()
        )
    );

-- Psychology
CREATE POLICY "Users can manage own psychology" ON public.psychology_records
    FOR ALL USING (auth.uid() = user_id);

-- Journal Entries
CREATE POLICY "Users can manage own journal" ON public.journal_entries
    FOR ALL USING (auth.uid() = user_id);

-- Screenshots
CREATE POLICY "Users can manage own screenshots" ON public.screenshots
    FOR ALL USING (auth.uid() = user_id);

-- Watchlists
CREATE POLICY "Users can manage own watchlists" ON public.watchlists
    FOR ALL USING (auth.uid() = user_id);

-- Holdings
CREATE POLICY "Users can manage own holdings" ON public.holdings
    FOR ALL USING (auth.uid() = user_id);

-- Transactions
CREATE POLICY "Users can manage own transactions" ON public.transactions
    FOR ALL USING (auth.uid() = user_id);

-- Goals
CREATE POLICY "Users can manage own goals" ON public.goals
    FOR ALL USING (auth.uid() = user_id);

-- Backtests
CREATE POLICY "Users can manage own backtests" ON public.backtests
    FOR ALL USING (auth.uid() = user_id);

-- Subscriptions
CREATE POLICY "Users can view own subscription" ON public.subscriptions
    FOR SELECT USING (auth.uid() = user_id);

-- Notifications
CREATE POLICY "Users can manage own notifications" ON public.notifications
    FOR ALL USING (auth.uid() = user_id);

-- Audit Logs: Insert own logs, view own logs
CREATE POLICY "Users can view own audit logs" ON public.audit_logs
    FOR SELECT USING (auth.uid() = user_id);

-- Automatically create profile & default free subscription on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
    INSERT INTO public.profiles (id, display_name, base_currency)
    VALUES (new.id, COALESCE(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)), 'USD');

    INSERT INTO public.subscriptions (user_id, plan, status)
    VALUES (new.id, 'free', 'active');

    INSERT INTO public.accounts (user_id, account_name, broker, account_type, initial_balance, current_balance, currency, is_default)
    VALUES (new.id, 'Primary Trading', 'Interactive Brokers', 'trading', 25000.00, 25000.00, 'USD', true);

    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
