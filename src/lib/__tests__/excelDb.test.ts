import { describe, it, expect, beforeEach, vi } from 'vitest';
import * as XLSX from 'xlsx';
import {
  buildExcelWorkbook,
  buildExcelBuffer,
  parseExcelWorkbook,
  initializeExcelDatabase,
  syncAllToExcelNow,
  getExcelSyncStatus,
  ExcelDatabaseSnapshot,
} from '../excelDb';

function createMemoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => (map.has(key) ? map.get(key)! : null),
    setItem: (key: string, val: string) => {
      map.set(key, String(val));
    },
    removeItem: (key: string) => {
      map.delete(key);
    },
    clear: () => map.clear(),
  };
}

function buildSampleSnapshot(): ExcelDatabaseSnapshot {
  const now = '2026-12-03T10:00:00.000Z';
  return {
    profile: {
      id: 'usr_01',
      display_name: 'Rohith Trader',
      country: 'IN',
      timezone: 'Asia/Kolkata',
      base_currency: 'INR',
      experience_level: 'intermediate',
      markets_traded: ['indian_stocks', 'crypto', 'forex'],
      bio: 'Price action & risk discipline',
      theme: 'light',
      risk_per_trade_pct: 1,
      max_daily_loss: 5000,
      max_weekly_loss: 15000,
      max_open_positions: 4,
      max_daily_trades: 8,
      is_onboarded: true,
      created_at: now,
      updated_at: now,
    },
    accounts: [
      {
        id: 'acc_in_01',
        user_id: 'usr_01',
        account_name: 'Zerodha Equity',
        broker: 'Zerodha',
        account_type: 'trading',
        initial_balance: 500000,
        current_balance: 512500,
        currency: 'INR',
        is_default: true,
        is_archived: false,
        created_at: now,
        updated_at: now,
      },
    ],
    trades: [
      {
        id: 'trd_in_01',
        user_id: 'usr_01',
        account_id: 'acc_in_01',
        trade_number: 1,
        symbol: 'RELIANCE',
        market: 'indian_stocks',
        exchange: 'NSE',
        trading_style: 'intraday',
        direction: 'long',
        strategy_id: 'str_01',
        setup: 'VWAP Reclaim',
        market_condition: 'trending_up',
        status: 'closed',
        entry_date: now,
        exit_date: now,
        entry_price: 2800,
        exit_price: 2850,
        quantity: 20,
        contract_multiplier: 1,
        stop_loss: 2775,
        target_price: 2850,
        initial_risk_amount: 500,
        potential_reward_amount: 1000,
        planned_rr: 2,
        actual_r_multiple: 1.9,
        entry_notional: 56000,
        exit_notional: 57000,
        gross_pnl: 1000,
        brokerage_fee: 40,
        other_charges: 10,
        net_pnl: 950,
        pnl_percentage: 1.7,
        market_metadata: { currency: 'INR', sector: 'Energy' },
        notes: 'Clean breakout',
        mistakes: [],
        is_rule_followed: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: 'trd_fx_02',
        user_id: 'usr_01',
        account_id: 'acc_in_01',
        trade_number: 2,
        symbol: 'EUR/USD',
        market: 'forex',
        exchange: 'OANDA',
        trading_style: 'swing',
        direction: 'short',
        status: 'open',
        entry_date: now,
        entry_price: 1.085,
        quantity: 10000,
        contract_multiplier: 1,
        stop_loss: 1.09,
        target_price: 1.075,
        entry_notional: 10850,
        gross_pnl: 0,
        brokerage_fee: 5,
        other_charges: 0,
        net_pnl: -5,
        pnl_percentage: -0.05,
        market_metadata: { currency: 'USD', leverage: 30 },
        mistakes: ['Late entry'],
        is_rule_followed: false,
        created_at: now,
        updated_at: now,
      },
    ],
    strategies: [
      {
        id: 'str_01',
        user_id: 'usr_01',
        name: 'ORB Breakout',
        market: 'indian_stocks',
        timeframe: '5m',
        expected_rr: 2,
        win_rate_target: 60,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
    ],
    watchlist: [
      {
        id: 'wl_01',
        user_id: 'usr_01',
        name: 'TCS Limited',
        instrument: 'TCS',
        market: 'indian_stocks',
        exchange: 'NSE',
        currency: 'INR',
        current_price: 4120,
        planned_entry: 4150,
        stop_loss: 4090,
        target_price: 4280,
        market_bias: 'bullish',
        created_at: now,
        updated_at: now,
      },
    ],
    psychology: [
      {
        id: 'psy_01',
        user_id: 'usr_01',
        entry_date: '2026-12-03',
        mood_before: 'confident',
        mood_after: 'calm',
        confidence_level: 8,
        fear_level: 2,
        greed_level: 2,
        fomo_level: 1,
        stress_level: 2,
        discipline_level: 9,
        revenge_trade: false,
        overtraded: false,
        rule_violations: [],
        daily_reflection: 'Followed plan strictly.',
        created_at: now,
      },
    ],
    journalEntries: [
      {
        id: 'j_01',
        user_id: 'usr_01',
        date: '2026-12-03',
        title: 'Session Review',
        content: 'Good patience waiting for VWAP.',
        daily_discipline_score: 90,
        market_sentiment: 'bullish',
        created_at: now,
        updated_at: now,
      },
    ],
    holdings: [
      {
        id: 'h_01',
        user_id: 'usr_01',
        account_id: 'acc_in_01',
        symbol: 'NIFTYBEES',
        name: 'Nifty 50 ETF',
        asset_class: 'etf',
        quantity: 100,
        average_buy_price: 250,
        current_price: 270,
        invested_amount: 25000,
        current_valuation: 27000,
        unrealized_pnl: 2000,
        realized_pnl: 0,
        total_dividends: 0,
        created_at: now,
        updated_at: now,
      },
    ],
    goals: [
      {
        id: 'g_01',
        user_id: 'usr_01',
        title: 'Max 1% Risk',
        category: 'risk_discipline',
        target_value: 30,
        current_value: 15,
        unit: 'days',
        status: 'in_progress',
        created_at: now,
      },
    ],
    backtests: [
      {
        id: 'bt_01',
        user_id: 'usr_01',
        title: 'ORB Nifty Test',
        instrument: 'NIFTY50',
        timeframe: '5m',
        period_start: '2026-01-01',
        period_end: '2026-06-30',
        total_trades: 40,
        winning_trades: 26,
        losing_trades: 14,
        win_rate: 65,
        profit_factor: 2.1,
        net_pnl: 45000,
        max_drawdown: 4.5,
        average_r: 1.6,
        created_at: now,
      },
    ],
  };
}

describe('Excel Database Engine (excelDb.ts)', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createMemoryStorage());
  });

  it('creates all 10 expected worksheets in buildExcelWorkbook', () => {
    const wb = buildExcelWorkbook(buildSampleSnapshot());
    expect(wb.SheetNames).toEqual([
      'Profile',
      'Accounts',
      'Trades',
      'Strategies',
      'Watchlist',
      'Psychology',
      'Journal_Entries',
      'Holdings',
      'Goals',
      'Backtests',
    ]);
  });

  it('preserves full round-trip fidelity through buildExcelBuffer and parseExcelWorkbook', () => {
    const sample = buildSampleSnapshot();
    const buf = buildExcelBuffer(sample);

    // Check ZIP / XLSX magic header (PK)
    const header = new Uint8Array(buf.slice(0, 2));
    expect(header[0]).toBe(0x50);
    expect(header[1]).toBe(0x4b);

    const parsed = parseExcelWorkbook(buf);

    expect(parsed.profile?.display_name).toBe('Rohith Trader');
    expect(parsed.profile?.base_currency).toBe('INR');
    expect(parsed.profile?.markets_traded).toEqual(['indian_stocks', 'crypto', 'forex']);
    expect(parsed.profile?.is_onboarded).toBe(true);

    expect(parsed.accounts).toHaveLength(1);
    expect(parsed.accounts?.[0].currency).toBe('INR');
    expect(parsed.accounts?.[0].is_default).toBe(true);

    expect(parsed.trades).toHaveLength(2);
    expect(parsed.trades?.[0].symbol).toBe('RELIANCE');
    expect(parsed.trades?.[0].market).toBe('indian_stocks');
    expect(parsed.trades?.[0].net_pnl).toBe(950);
    expect(parsed.trades?.[0].market_metadata?.currency).toBe('INR');
    expect(parsed.trades?.[0].is_rule_followed).toBe(true);

    expect(parsed.trades?.[1].symbol).toBe('EUR/USD');
    expect(parsed.trades?.[1].status).toBe('open');
    expect(parsed.trades?.[1].exit_price).toBeUndefined();
    expect(parsed.trades?.[1].market_metadata?.currency).toBe('USD');
    expect(parsed.trades?.[1].mistakes).toEqual(['Late entry']);
    expect(parsed.trades?.[1].is_rule_followed).toBe(false);

    expect(parsed.strategies?.[0].name).toBe('ORB Breakout');
    expect(parsed.watchlist?.[0].currency).toBe('INR');
    expect(parsed.psychology?.[0].revenge_trade).toBe(false);
    expect(parsed.journalEntries?.[0].daily_discipline_score).toBe(90);
    expect(parsed.holdings?.[0].symbol).toBe('NIFTYBEES');
    expect(parsed.goals?.[0].target_value).toBe(30);
    expect(parsed.backtests?.[0].win_rate).toBe(65);
  });

  it('handles empty collections gracefully without crashing', () => {
    const emptySnapshot: ExcelDatabaseSnapshot = {
      profile: null,
      accounts: [],
      trades: [],
      strategies: [],
      watchlist: [],
      psychology: [],
      journalEntries: [],
      holdings: [],
      goals: [],
      backtests: [],
    };
    const wb = buildExcelWorkbook(emptySnapshot);
    const arr = XLSX.write(wb, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;
    const parsed = parseExcelWorkbook(arr);

    expect(parsed.profile).toBeUndefined();
    expect(parsed.accounts).toEqual([]);
    expect(parsed.trades).toEqual([]);
    expect(parsed.watchlist).toEqual([]);
  });

  it('falls back safely to browser_excel when static SPA host returns HTML for /api/excel-db', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        status: 200,
        ok: true,
        headers: new Headers({ 'content-type': 'text/html; charset=utf-8' }),
        arrayBuffer: async () => new TextEncoder().encode('<!doctype html><html></html>').buffer,
      }))
    );

    const loaded = await initializeExcelDatabase();
    expect(loaded).toBe(false);
    expect(getExcelSyncStatus().mode).toBe('browser_excel');

    await syncAllToExcelNow();
    expect(getExcelSyncStatus().mode).toBe('browser_excel');
  });

  it('connects in disk_excel mode when Vite Excel middleware returns valid XLSX bytes', async () => {
    const sampleBuf = buildExcelBuffer(buildSampleSnapshot());
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        status: 200,
        ok: true,
        headers: new Headers({
          'content-type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        }),
        arrayBuffer: async () => sampleBuf,
      }))
    );

    const loaded = await initializeExcelDatabase();
    expect(loaded).toBe(true);
    expect(getExcelSyncStatus().mode).toBe('disk_excel');
  });
});
