import * as XLSX from 'xlsx';
import {
  UserProfile,
  TradingAccount,
  Trade,
  TradeStrategy,
  WatchlistItem,
  PsychologyRecord,
  JournalEntry,
  PortfolioHolding,
  GoalChallenge,
  BacktestRecord,
} from '../types/database.types';

export const STORAGE_KEYS = {
  USER: 'traders_diary_auth_user',
  PROFILE: 'traders_diary_auth_profile',
  ACCOUNTS: 'traders_diary_accounts',
  TRADES: 'traders_diary_trades',
  STRATEGIES: 'traders_diary_strategies',
  WATCHLIST: 'traders_diary_watchlist_v2',
  PSYCHOLOGY: 'traders_diary_psychology',
  JOURNAL: 'traders_diary_journal',
  HOLDINGS: 'traders_diary_holdings',
  GOALS: 'traders_diary_goals',
  BACKTESTS: 'traders_diary_backtests',
};

export interface ExcelDatabaseSnapshot {
  profile: UserProfile | null;
  accounts: TradingAccount[];
  trades: Trade[];
  strategies: TradeStrategy[];
  watchlist: WatchlistItem[];
  psychology: PsychologyRecord[];
  journalEntries: JournalEntry[];
  holdings: PortfolioHolding[];
  goals: GoalChallenge[];
  backtests: BacktestRecord[];
}

export interface ExcelSyncStatus {
  mode: 'disk_excel' | 'browser_excel';
  filePath: string;
  linkedFileName?: string;
  lastSavedAt: string | null;
  isSyncing: boolean;
  error: string | null;
}

let linkedFileHandle: any = null;
let currentStatus: ExcelSyncStatus = {
  mode: 'disk_excel',
  filePath: 'data/Traders_Diary_Database.xlsx',
  lastSavedAt: null,
  isSyncing: false,
  error: null,
};

type StatusListener = (status: ExcelSyncStatus) => void;
const listeners = new Set<StatusListener>();

function updateStatus(patch: Partial<ExcelSyncStatus>) {
  currentStatus = { ...currentStatus, ...patch };
  listeners.forEach((fn) => fn(currentStatus));
}

export function getExcelSyncStatus(): ExcelSyncStatus {
  return currentStatus;
}

export function subscribeExcelSyncStatus(fn: StatusListener): () => void {
  listeners.add(fn);
  fn(currentStatus);
  return () => listeners.delete(fn);
}

function safeJsonParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function readSnapshotFromStorage(): ExcelDatabaseSnapshot {
  return {
    profile: safeJsonParse<UserProfile | null>(localStorage.getItem(STORAGE_KEYS.PROFILE), null),
    accounts: safeJsonParse<TradingAccount[]>(localStorage.getItem(STORAGE_KEYS.ACCOUNTS), []),
    trades: safeJsonParse<Trade[]>(localStorage.getItem(STORAGE_KEYS.TRADES), []),
    strategies: safeJsonParse<TradeStrategy[]>(localStorage.getItem(STORAGE_KEYS.STRATEGIES), []),
    watchlist: safeJsonParse<WatchlistItem[]>(localStorage.getItem(STORAGE_KEYS.WATCHLIST), []),
    psychology: safeJsonParse<PsychologyRecord[]>(localStorage.getItem(STORAGE_KEYS.PSYCHOLOGY), []),
    journalEntries: safeJsonParse<JournalEntry[]>(localStorage.getItem(STORAGE_KEYS.JOURNAL), []),
    holdings: safeJsonParse<PortfolioHolding[]>(localStorage.getItem(STORAGE_KEYS.HOLDINGS), []),
    goals: safeJsonParse<GoalChallenge[]>(localStorage.getItem(STORAGE_KEYS.GOALS), []),
    backtests: safeJsonParse<BacktestRecord[]>(localStorage.getItem(STORAGE_KEYS.BACKTESTS), []),
  };
}

export function writeSnapshotToStorage(snapshot: Partial<ExcelDatabaseSnapshot>) {
  if (snapshot.profile) {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(snapshot.profile));
    if (!localStorage.getItem(STORAGE_KEYS.USER)) {
      localStorage.setItem(
        STORAGE_KEYS.USER,
        JSON.stringify({ id: snapshot.profile.id || 'usr_default_demo_01', email: 'trader@tradersdiary.local' })
      );
    }
  }
  if (snapshot.accounts) localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(snapshot.accounts));
  if (snapshot.trades) localStorage.setItem(STORAGE_KEYS.TRADES, JSON.stringify(snapshot.trades));
  if (snapshot.strategies) localStorage.setItem(STORAGE_KEYS.STRATEGIES, JSON.stringify(snapshot.strategies));
  if (snapshot.watchlist) localStorage.setItem(STORAGE_KEYS.WATCHLIST, JSON.stringify(snapshot.watchlist));
  if (snapshot.psychology) localStorage.setItem(STORAGE_KEYS.PSYCHOLOGY, JSON.stringify(snapshot.psychology));
  if (snapshot.journalEntries) localStorage.setItem(STORAGE_KEYS.JOURNAL, JSON.stringify(snapshot.journalEntries));
  if (snapshot.holdings) localStorage.setItem(STORAGE_KEYS.HOLDINGS, JSON.stringify(snapshot.holdings));
  if (snapshot.goals) localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(snapshot.goals));
  if (snapshot.backtests) localStorage.setItem(STORAGE_KEYS.BACKTESTS, JSON.stringify(snapshot.backtests));
}

function appendJsonSheet(wb: XLSX.WorkBook, sheetName: string, rows: Record<string, any>[], emptyHeaders: string[]) {
  const ws =
    rows.length > 0
      ? XLSX.utils.json_to_sheet(rows)
      : XLSX.utils.aoa_to_sheet([emptyHeaders]);
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
}

/**
 * Builds a complete multi-sheet Excel Workbook (.xlsx) containing ALL app details.
 */
export function buildExcelWorkbook(snapshot: ExcelDatabaseSnapshot): XLSX.WorkBook {
  const wb = XLSX.utils.book_new();

  // 1. Profile sheet
  const profileRows = snapshot.profile
    ? [
        {
          id: snapshot.profile.id,
          display_name: snapshot.profile.display_name,
          country: snapshot.profile.country,
          timezone: snapshot.profile.timezone,
          base_currency: snapshot.profile.base_currency,
          experience_level: snapshot.profile.experience_level,
          markets_traded: JSON.stringify(snapshot.profile.markets_traded || []),
          bio: snapshot.profile.bio || '',
          theme: snapshot.profile.theme,
          risk_per_trade_pct: snapshot.profile.risk_per_trade_pct,
          max_daily_loss: snapshot.profile.max_daily_loss,
          max_weekly_loss: snapshot.profile.max_weekly_loss,
          max_open_positions: snapshot.profile.max_open_positions,
          max_daily_trades: snapshot.profile.max_daily_trades,
          is_onboarded: snapshot.profile.is_onboarded,
          created_at: snapshot.profile.created_at,
          updated_at: snapshot.profile.updated_at,
        },
      ]
    : [];
  appendJsonSheet(wb, 'Profile', profileRows, [
    'id',
    'display_name',
    'country',
    'timezone',
    'base_currency',
    'experience_level',
    'markets_traded',
    'bio',
    'theme',
    'risk_per_trade_pct',
    'max_daily_loss',
    'max_weekly_loss',
    'max_open_positions',
    'max_daily_trades',
    'is_onboarded',
    'created_at',
    'updated_at',
  ]);

  // 2. Accounts sheet
  const accountRows = snapshot.accounts.map((a) => ({
    id: a.id,
    user_id: a.user_id,
    account_name: a.account_name,
    broker: a.broker,
    account_type: a.account_type,
    initial_balance: a.initial_balance,
    current_balance: a.current_balance,
    currency: a.currency,
    is_default: a.is_default,
    is_archived: a.is_archived,
    description: a.description || '',
    created_at: a.created_at,
    updated_at: a.updated_at,
  }));
  appendJsonSheet(wb, 'Accounts', accountRows, [
    'id',
    'user_id',
    'account_name',
    'broker',
    'account_type',
    'initial_balance',
    'current_balance',
    'currency',
    'is_default',
    'is_archived',
    'description',
    'created_at',
    'updated_at',
  ]);

  // 3. Trades sheet
  const tradeRows = snapshot.trades.map((t) => ({
    trade_number: t.trade_number ?? '',
    id: t.id,
    user_id: t.user_id,
    account_id: t.account_id,
    symbol: t.symbol,
    market: t.market,
    exchange: t.exchange || '',
    currency: t.market_metadata?.currency || '',
    trading_style: t.trading_style,
    direction: t.direction,
    status: t.status,
    entry_date: t.entry_date,
    exit_date: t.exit_date || '',
    entry_price: t.entry_price,
    exit_price: t.exit_price ?? '',
    quantity: t.quantity,
    contract_multiplier: t.contract_multiplier,
    stop_loss: t.stop_loss ?? '',
    target_price: t.target_price ?? '',
    initial_risk_amount: t.initial_risk_amount ?? '',
    potential_reward_amount: t.potential_reward_amount ?? '',
    planned_rr: t.planned_rr ?? '',
    actual_r_multiple: t.actual_r_multiple ?? '',
    entry_notional: t.entry_notional,
    exit_notional: t.exit_notional ?? '',
    gross_pnl: t.gross_pnl,
    brokerage_fee: t.brokerage_fee,
    other_charges: t.other_charges,
    net_pnl: t.net_pnl,
    pnl_percentage: t.pnl_percentage,
    strategy_id: t.strategy_id || '',
    setup: t.setup || '',
    market_condition: t.market_condition || '',
    notes: t.notes || '',
    mistakes: JSON.stringify(t.mistakes || []),
    lessons_learned: t.lessons_learned || '',
    rating: t.rating ?? 5,
    is_rule_followed: t.is_rule_followed,
    market_metadata: JSON.stringify(t.market_metadata || {}),
    created_at: t.created_at,
    updated_at: t.updated_at,
  }));
  appendJsonSheet(wb, 'Trades', tradeRows, [
    'trade_number',
    'id',
    'user_id',
    'account_id',
    'symbol',
    'market',
    'exchange',
    'currency',
    'trading_style',
    'direction',
    'status',
    'entry_date',
    'exit_date',
    'entry_price',
    'exit_price',
    'quantity',
    'contract_multiplier',
    'stop_loss',
    'target_price',
    'initial_risk_amount',
    'potential_reward_amount',
    'planned_rr',
    'actual_r_multiple',
    'entry_notional',
    'exit_notional',
    'gross_pnl',
    'brokerage_fee',
    'other_charges',
    'net_pnl',
    'pnl_percentage',
    'strategy_id',
    'setup',
    'market_condition',
    'notes',
    'mistakes',
    'lessons_learned',
    'rating',
    'is_rule_followed',
    'market_metadata',
    'created_at',
    'updated_at',
  ]);

  // 4. Strategies sheet
  appendJsonSheet(
    wb,
    'Strategies',
    snapshot.strategies.map((s) => ({ ...s })),
    [
      'id',
      'user_id',
      'name',
      'market',
      'timeframe',
      'description',
      'entry_conditions',
      'exit_conditions',
      'stop_loss_rules',
      'target_rules',
      'expected_rr',
      'win_rate_target',
      'is_active',
      'created_at',
      'updated_at',
    ]
  );

  // 5. Watchlist sheet
  appendJsonSheet(
    wb,
    'Watchlist',
    snapshot.watchlist.map((w) => ({ ...w })),
    [
      'id',
      'user_id',
      'name',
      'instrument',
      'market',
      'exchange',
      'currency',
      'current_price',
      'planned_entry',
      'stop_loss',
      'target_price',
      'market_bias',
      'support_level',
      'resistance_level',
      'notes',
      'created_at',
      'updated_at',
    ]
  );

  // 6. Psychology sheet
  appendJsonSheet(
    wb,
    'Psychology',
    snapshot.psychology.map((p) => ({
      ...p,
      rule_violations: JSON.stringify(p.rule_violations || []),
    })),
    [
      'id',
      'user_id',
      'entry_date',
      'mood_before',
      'mood_after',
      'confidence_level',
      'fear_level',
      'greed_level',
      'fomo_level',
      'stress_level',
      'discipline_level',
      'revenge_trade',
      'overtraded',
      'rule_violations',
      'daily_reflection',
      'created_at',
    ]
  );

  // 7. Journal Entries sheet
  appendJsonSheet(
    wb,
    'Journal_Entries',
    snapshot.journalEntries.map((j) => ({ ...j })),
    [
      'id',
      'user_id',
      'date',
      'title',
      'content',
      'daily_discipline_score',
      'market_sentiment',
      'key_lessons',
      'plan_for_tomorrow',
      'created_at',
      'updated_at',
    ]
  );

  // 8. Holdings sheet
  appendJsonSheet(
    wb,
    'Holdings',
    snapshot.holdings.map((h) => ({ ...h })),
    [
      'id',
      'user_id',
      'account_id',
      'symbol',
      'name',
      'asset_class',
      'sector',
      'quantity',
      'average_buy_price',
      'current_price',
      'invested_amount',
      'current_valuation',
      'unrealized_pnl',
      'realized_pnl',
      'total_dividends',
      'investment_thesis',
      'target_allocation_pct',
      'created_at',
      'updated_at',
    ]
  );

  // 9. Goals sheet
  appendJsonSheet(
    wb,
    'Goals',
    snapshot.goals.map((g) => ({ ...g })),
    ['id', 'user_id', 'title', 'category', 'target_value', 'current_value', 'unit', 'deadline', 'status', 'notes', 'created_at']
  );

  // 10. Backtests sheet
  appendJsonSheet(
    wb,
    'Backtests',
    snapshot.backtests.map((b) => ({ ...b })),
    [
      'id',
      'user_id',
      'strategy_id',
      'title',
      'instrument',
      'timeframe',
      'period_start',
      'period_end',
      'total_trades',
      'winning_trades',
      'losing_trades',
      'win_rate',
      'profit_factor',
      'net_pnl',
      'max_drawdown',
      'average_r',
      'notes',
      'created_at',
    ]
  );

  return wb;
}

function parseBool(v: any, defaultVal = false): boolean {
  if (typeof v === 'boolean') return v;
  if (typeof v === 'string') return v.toLowerCase() === 'true';
  return defaultVal;
}

function parseOptionalNumber(v: any): number | undefined {
  if (v === '' || v === null || v === undefined) return undefined;
  const n = Number(v);
  return isNaN(n) ? undefined : n;
}

/**
 * Parses an Excel Workbook (.xlsx ArrayBuffer) back into domain snapshot objects.
 */
export function parseExcelWorkbook(buffer: ArrayBuffer): Partial<ExcelDatabaseSnapshot> {
  const wb = XLSX.read(buffer, { type: 'array' });
  const result: Partial<ExcelDatabaseSnapshot> = {};

  const readSheet = (name: string): Record<string, any>[] => {
    const ws = wb.Sheets[name];
    if (!ws) return [];
    return XLSX.utils.sheet_to_json<Record<string, any>>(ws, { defval: '' });
  };

  const profileRows = readSheet('Profile');
  if (profileRows.length > 0) {
    const p = profileRows[0];
    result.profile = {
      id: String(p.id || 'usr_default_demo_01'),
      display_name: String(p.display_name || 'Trader'),
      country: String(p.country || 'IN'),
      timezone: String(p.timezone || 'Asia/Kolkata'),
      base_currency: String(p.base_currency || 'INR'),
      experience_level: (p.experience_level || 'intermediate') as any,
      markets_traded: safeJsonParse(String(p.markets_traded || '[]'), ['indian_stocks', 'crypto', 'forex']),
      bio: String(p.bio || ''),
      theme: (p.theme || 'light') as any,
      risk_per_trade_pct: Number(p.risk_per_trade_pct || 1),
      max_daily_loss: Number(p.max_daily_loss || 500),
      max_weekly_loss: Number(p.max_weekly_loss || 1500),
      max_open_positions: Number(p.max_open_positions || 5),
      max_daily_trades: Number(p.max_daily_trades || 10),
      is_onboarded: parseBool(p.is_onboarded, true),
      created_at: String(p.created_at || new Date().toISOString()),
      updated_at: String(p.updated_at || new Date().toISOString()),
    };
  }

  if (wb.Sheets['Accounts']) {
    result.accounts = readSheet('Accounts')
      .filter((r) => r.id && r.account_name)
      .map((a) => ({
        id: String(a.id),
        user_id: String(a.user_id || 'usr_default_demo_01'),
        account_name: String(a.account_name),
        broker: String(a.broker || ''),
        account_type: (a.account_type || 'trading') as any,
        initial_balance: Number(a.initial_balance || 0),
        current_balance: Number(a.current_balance || 0),
        currency: String(a.currency || 'USD'),
        is_default: parseBool(a.is_default, false),
        is_archived: parseBool(a.is_archived, false),
        description: a.description ? String(a.description) : undefined,
        created_at: String(a.created_at || new Date().toISOString()),
        updated_at: String(a.updated_at || new Date().toISOString()),
      }));
  }

  if (wb.Sheets['Trades']) {
    result.trades = readSheet('Trades')
      .filter((r) => r.id && r.symbol)
      .map((t) => {
        const meta = safeJsonParse<Record<string, any>>(String(t.market_metadata || '{}'), {});
        if (t.currency && !meta.currency) meta.currency = String(t.currency);
        return {
          id: String(t.id),
          user_id: String(t.user_id || 'usr_default_demo_01'),
          account_id: String(t.account_id || 'acc_ibkr_01'),
          trade_number: parseOptionalNumber(t.trade_number),
          symbol: String(t.symbol),
          market: (t.market || 'stocks') as any,
          exchange: t.exchange ? String(t.exchange) : undefined,
          trading_style: (t.trading_style || 'intraday') as any,
          direction: (t.direction || 'long') as any,
          strategy_id: t.strategy_id ? String(t.strategy_id) : undefined,
          setup: t.setup ? String(t.setup) : undefined,
          market_condition: t.market_condition ? (String(t.market_condition) as any) : undefined,
          status: (t.status || 'open') as any,
          entry_date: String(t.entry_date || new Date().toISOString()),
          exit_date: t.exit_date ? String(t.exit_date) : undefined,
          entry_price: Number(t.entry_price || 0),
          exit_price: parseOptionalNumber(t.exit_price),
          quantity: Number(t.quantity || 0),
          contract_multiplier: Number(t.contract_multiplier || 1),
          stop_loss: parseOptionalNumber(t.stop_loss),
          target_price: parseOptionalNumber(t.target_price),
          initial_risk_amount: parseOptionalNumber(t.initial_risk_amount),
          potential_reward_amount: parseOptionalNumber(t.potential_reward_amount),
          planned_rr: parseOptionalNumber(t.planned_rr),
          actual_r_multiple: parseOptionalNumber(t.actual_r_multiple),
          entry_notional: Number(t.entry_notional || 0),
          exit_notional: parseOptionalNumber(t.exit_notional),
          gross_pnl: Number(t.gross_pnl || 0),
          brokerage_fee: Number(t.brokerage_fee || 0),
          other_charges: Number(t.other_charges || 0),
          net_pnl: Number(t.net_pnl || 0),
          pnl_percentage: Number(t.pnl_percentage || 0),
          market_metadata: meta,
          notes: t.notes ? String(t.notes) : undefined,
          mistakes: safeJsonParse<string[]>(String(t.mistakes || '[]'), []),
          lessons_learned: t.lessons_learned ? String(t.lessons_learned) : undefined,
          rating: parseOptionalNumber(t.rating),
          is_rule_followed: parseBool(t.is_rule_followed, true),
          created_at: String(t.created_at || new Date().toISOString()),
          updated_at: String(t.updated_at || new Date().toISOString()),
        };
      });
  }

  if (wb.Sheets['Strategies']) {
    result.strategies = readSheet('Strategies')
      .filter((r) => r.id && r.name)
      .map((s) => ({
        id: String(s.id),
        user_id: String(s.user_id || 'usr_default_demo_01'),
        name: String(s.name),
        market: s.market ? (String(s.market) as any) : undefined,
        timeframe: s.timeframe ? String(s.timeframe) : undefined,
        description: s.description ? String(s.description) : undefined,
        entry_conditions: s.entry_conditions ? String(s.entry_conditions) : undefined,
        exit_conditions: s.exit_conditions ? String(s.exit_conditions) : undefined,
        stop_loss_rules: s.stop_loss_rules ? String(s.stop_loss_rules) : undefined,
        target_rules: s.target_rules ? String(s.target_rules) : undefined,
        expected_rr: parseOptionalNumber(s.expected_rr),
        win_rate_target: parseOptionalNumber(s.win_rate_target),
        is_active: parseBool(s.is_active, true),
        created_at: String(s.created_at || new Date().toISOString()),
        updated_at: String(s.updated_at || new Date().toISOString()),
      }));
  }

  if (wb.Sheets['Watchlist']) {
    result.watchlist = readSheet('Watchlist')
      .filter((r) => r.id && r.instrument)
      .map((w) => ({
        id: String(w.id),
        user_id: String(w.user_id || 'usr_default_demo_01'),
        name: String(w.name || 'Watchlist'),
        instrument: String(w.instrument),
        market: (w.market || 'stocks') as any,
        exchange: w.exchange ? String(w.exchange) : undefined,
        currency: w.currency ? (String(w.currency) as any) : undefined,
        current_price: parseOptionalNumber(w.current_price),
        planned_entry: parseOptionalNumber(w.planned_entry),
        stop_loss: parseOptionalNumber(w.stop_loss),
        target_price: parseOptionalNumber(w.target_price),
        market_bias: w.market_bias ? (String(w.market_bias) as any) : undefined,
        support_level: parseOptionalNumber(w.support_level),
        resistance_level: parseOptionalNumber(w.resistance_level),
        notes: w.notes ? String(w.notes) : undefined,
        created_at: String(w.created_at || new Date().toISOString()),
        updated_at: String(w.updated_at || new Date().toISOString()),
      }));
  }

  if (wb.Sheets['Psychology']) {
    result.psychology = readSheet('Psychology')
      .filter((r) => r.id)
      .map((p) => ({
        id: String(p.id),
        user_id: String(p.user_id || 'usr_default_demo_01'),
        entry_date: String(p.entry_date),
        mood_before: p.mood_before ? (String(p.mood_before) as any) : undefined,
        mood_after: p.mood_after ? (String(p.mood_after) as any) : undefined,
        confidence_level: Number(p.confidence_level || 5),
        fear_level: Number(p.fear_level || 5),
        greed_level: Number(p.greed_level || 5),
        fomo_level: Number(p.fomo_level || 5),
        stress_level: Number(p.stress_level || 5),
        discipline_level: Number(p.discipline_level || 5),
        revenge_trade: parseBool(p.revenge_trade, false),
        overtraded: parseBool(p.overtraded, false),
        rule_violations: safeJsonParse<string[]>(String(p.rule_violations || '[]'), []),
        daily_reflection: p.daily_reflection ? String(p.daily_reflection) : undefined,
        created_at: String(p.created_at || new Date().toISOString()),
      }));
  }

  if (wb.Sheets['Journal_Entries']) {
    result.journalEntries = readSheet('Journal_Entries')
      .filter((r) => r.id && r.date)
      .map((j) => ({
        id: String(j.id),
        user_id: String(j.user_id || 'usr_default_demo_01'),
        date: String(j.date),
        title: String(j.title || ''),
        content: String(j.content || ''),
        daily_discipline_score: Number(j.daily_discipline_score || 80),
        market_sentiment: j.market_sentiment ? (String(j.market_sentiment) as any) : undefined,
        key_lessons: j.key_lessons ? String(j.key_lessons) : undefined,
        plan_for_tomorrow: j.plan_for_tomorrow ? String(j.plan_for_tomorrow) : undefined,
        created_at: String(j.created_at || new Date().toISOString()),
        updated_at: String(j.updated_at || new Date().toISOString()),
      }));
  }

  if (wb.Sheets['Holdings']) {
    result.holdings = readSheet('Holdings')
      .filter((r) => r.id && r.symbol)
      .map((h) => ({
        id: String(h.id),
        user_id: String(h.user_id || 'usr_default_demo_01'),
        account_id: String(h.account_id || 'acc_ibkr_01'),
        symbol: String(h.symbol),
        name: h.name ? String(h.name) : undefined,
        asset_class: (h.asset_class || 'stocks') as any,
        sector: h.sector ? String(h.sector) : undefined,
        quantity: Number(h.quantity || 0),
        average_buy_price: Number(h.average_buy_price || 0),
        current_price: Number(h.current_price || 0),
        invested_amount: Number(h.invested_amount || 0),
        current_valuation: Number(h.current_valuation || 0),
        unrealized_pnl: Number(h.unrealized_pnl || 0),
        realized_pnl: Number(h.realized_pnl || 0),
        total_dividends: Number(h.total_dividends || 0),
        investment_thesis: h.investment_thesis ? String(h.investment_thesis) : undefined,
        target_allocation_pct: parseOptionalNumber(h.target_allocation_pct),
        created_at: String(h.created_at || new Date().toISOString()),
        updated_at: String(h.updated_at || new Date().toISOString()),
      }));
  }

  if (wb.Sheets['Goals']) {
    result.goals = readSheet('Goals')
      .filter((r) => r.id && r.title)
      .map((g) => ({
        id: String(g.id),
        user_id: String(g.user_id || 'usr_default_demo_01'),
        title: String(g.title),
        category: (g.category || 'risk_discipline') as any,
        target_value: Number(g.target_value || 0),
        current_value: Number(g.current_value || 0),
        unit: String(g.unit || 'days'),
        deadline: g.deadline ? String(g.deadline) : undefined,
        status: (g.status || 'in_progress') as any,
        notes: g.notes ? String(g.notes) : undefined,
        created_at: String(g.created_at || new Date().toISOString()),
      }));
  }

  if (wb.Sheets['Backtests']) {
    result.backtests = readSheet('Backtests')
      .filter((r) => r.id && r.title)
      .map((b) => ({
        id: String(b.id),
        user_id: String(b.user_id || 'usr_default_demo_01'),
        strategy_id: b.strategy_id ? String(b.strategy_id) : undefined,
        title: String(b.title),
        instrument: String(b.instrument || ''),
        timeframe: String(b.timeframe || '15m'),
        period_start: String(b.period_start || ''),
        period_end: String(b.period_end || ''),
        total_trades: Number(b.total_trades || 0),
        winning_trades: Number(b.winning_trades || 0),
        losing_trades: Number(b.losing_trades || 0),
        win_rate: Number(b.win_rate || 0),
        profit_factor: Number(b.profit_factor || 0),
        net_pnl: Number(b.net_pnl || 0),
        max_drawdown: Number(b.max_drawdown || 0),
        average_r: Number(b.average_r || 0),
        notes: b.notes ? String(b.notes) : undefined,
        created_at: String(b.created_at || new Date().toISOString()),
      }));
  }

  return result;
}

/**
 * Generates an Excel .xlsx ArrayBuffer from the current storage snapshot.
 */
export function buildExcelBuffer(override?: Partial<ExcelDatabaseSnapshot>): ArrayBuffer {
  const snapshot = { ...readSnapshotFromStorage(), ...(override || {}) };
  const wb = buildExcelWorkbook(snapshot);
  return XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
}

let syncTimer: any = null;

/**
 * Syncs all app data to the Excel workbook on disk (/api/excel-db) and any user-linked Excel file.
 */
export function scheduleExcelSync() {
  if (syncTimer) clearTimeout(syncTimer);
  syncTimer = setTimeout(() => {
    void syncAllToExcelNow();
  }, 150);
}

export async function syncAllToExcelNow(): Promise<void> {
  updateStatus({ isSyncing: true, error: null });
  try {
    const buffer = buildExcelBuffer();

    // 1. Write to Vite dev/preview disk Excel database (data/Traders_Diary_Database.xlsx)
    let diskOk = false;
    try {
      const resp = await fetch('/api/excel-db', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        },
        body: buffer,
      });
      const contentType = resp.headers.get('content-type') || '';
      if (resp.ok && contentType.includes('application/json')) {
        const json = await resp.json();
        diskOk = json?.ok === true;
      }
    } catch {
      // Static build without dev middleware: fall back gracefully
    }

    // 2. Write to user-linked local Excel file via File System Access API if connected
    if (linkedFileHandle) {
      try {
        const writable = await linkedFileHandle.createWritable();
        await writable.write(buffer);
        await writable.close();
      } catch (err) {
        console.warn('Linked Excel file write skipped:', err);
      }
    }

    updateStatus({
      mode: diskOk ? 'disk_excel' : 'browser_excel',
      filePath: diskOk ? 'data/Traders_Diary_Database.xlsx' : linkedFileHandle?.name || 'Browser Excel Store',
      lastSavedAt: new Date().toISOString(),
      isSyncing: false,
      error: null,
    });
  } catch (err: any) {
    updateStatus({
      isSyncing: false,
      error: err?.message || 'Excel sync error',
    });
  }
}

/**
 * Loads existing Excel workbook from disk (/api/excel-db) on startup if present,
 * or initializes the disk Excel file from default seed data.
 */
export async function initializeExcelDatabase(): Promise<boolean> {
  try {
    const resp = await fetch('/api/excel-db');
    const contentType = (resp.headers.get('content-type') || '').toLowerCase();
    const isExcelResponse =
      contentType.includes('spreadsheetml') || contentType.includes('octet-stream');

    if (resp.status === 200 && isExcelResponse) {
      const buf = await resp.arrayBuffer();
      const header = new Uint8Array(buf.slice(0, 2));
      const isZipSignature = header.length === 2 && header[0] === 0x50 && header[1] === 0x4b;
      if (buf.byteLength > 0 && isZipSignature) {
        const parsed = parseExcelWorkbook(buf);
        writeSnapshotToStorage(parsed);
        updateStatus({
          mode: 'disk_excel',
          filePath: 'data/Traders_Diary_Database.xlsx',
          lastSavedAt: new Date().toISOString(),
          error: null,
        });
        return true;
      }
    }
    // If file doesn't exist yet on disk (204 from Vite middleware), write initial snapshot to create it
    if (resp.status === 204) {
      await syncAllToExcelNow();
      return true;
    }
  } catch {
    // ignore network failure in offline/static mode
  }
  updateStatus({
    mode: 'browser_excel',
    filePath: linkedFileHandle?.name || 'Browser Excel Store',
  });
  return false;
}

/**
 * Triggers an immediate download of the full multi-sheet .xlsx database.
 */
export function downloadFullExcelWorkbook(filename?: string) {
  const snapshot = readSnapshotFromStorage();
  const wb = buildExcelWorkbook(snapshot);
  const name = filename || `Traders_Diary_Database_${new Date().toISOString().slice(0, 10)}.xlsx`;
  XLSX.writeFile(wb, name);
}

/**
 * Imports an uploaded .xlsx Excel workbook and restores all sheets into storage + disk Excel file.
 */
export async function importFullExcelWorkbook(file: File): Promise<Partial<ExcelDatabaseSnapshot>> {
  const buf = await file.arrayBuffer();
  const parsed = parseExcelWorkbook(buf);
  writeSnapshotToStorage(parsed);
  await syncAllToExcelNow();
  return parsed;
}

/**
 * Connects a user-chosen .xlsx file on their PC via File System Access API (Chrome/Edge).
 */
export async function linkCustomExcelFile(): Promise<string | null> {
  const picker = (window as any).showSaveFilePicker;
  if (!picker) {
    throw new Error('Direct file linking is supported in Chrome and Edge. You can still use Download / Upload .xlsx anytime.');
  }
  const handle = await picker({
    suggestedName: 'Traders_Diary_Database.xlsx',
    types: [
      {
        description: 'Excel Workbook',
        accept: {
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
        },
      },
    ],
  });
  linkedFileHandle = handle;
  updateStatus({ linkedFileName: handle.name });
  await syncAllToExcelNow();
  return handle.name;
}
