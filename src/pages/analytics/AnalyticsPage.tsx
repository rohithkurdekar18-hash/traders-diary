import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';
import {
  BarChart3,
  TrendingUp,
  Percent,
  Flame,
  ShieldAlert,
  ArrowDownRight,
  Clock,
  Compass,
} from 'lucide-react';
import { Card, CardTitle, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Select } from '../../components/ui/Input';
import { useTradeStore } from '../../store/tradeStore';
import { useAccountStore } from '../../store/accountStore';
import { formatCurrency, formatPercent } from '../../lib/utils';

export const AnalyticsPage: React.FC = () => {
  const { filters, setFilters, getFilteredTrades, getPortfolioKpis, strategies } = useTradeStore();
  const { accounts, selectedAccountId } = useAccountStore();

  const selectedAccount = accounts.find((a) => a.id === selectedAccountId) || accounts[0];
  const initialCap = selectedAccount ? selectedAccount.initial_balance : 50000;
  const kpis = getPortfolioKpis(initialCap);
  const trades = getFilteredTrades();

  // Day of week analysis
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dayPnlMap: Record<string, { day: string; pnl: number; count: number }> = {
    Mon: { day: 'Mon', pnl: 0, count: 0 },
    Tue: { day: 'Tue', pnl: 0, count: 0 },
    Wed: { day: 'Wed', pnl: 0, count: 0 },
    Thu: { day: 'Thu', pnl: 0, count: 0 },
    Fri: { day: 'Fri', pnl: 0, count: 0 },
  };

  trades.forEach((t) => {
    const day = dayNames[new Date(t.entry_date).getDay()];
    if (dayPnlMap[day]) {
      dayPnlMap[day].pnl += t.net_pnl || 0;
      dayPnlMap[day].count += 1;
    }
  });

  const dayOfWeekData = Object.values(dayPnlMap);

  // Market performance breakdown
  const marketMap: Record<string, { market: string; pnl: number; trades: number }> = {};
  trades.forEach((t) => {
    if (!marketMap[t.market]) marketMap[t.market] = { market: t.market.toUpperCase(), pnl: 0, trades: 0 };
    marketMap[t.market].pnl += t.net_pnl || 0;
    marketMap[t.market].trades += 1;
  });
  const marketData = Object.values(marketMap);

  // Long vs Short breakdown
  const longTrades = trades.filter((t) => t.direction === 'long');
  const shortTrades = trades.filter((t) => t.direction === 'short');
  const longPnl = longTrades.reduce((s, t) => s + (t.net_pnl || 0), 0);
  const shortPnl = shortTrades.reduce((s, t) => s + (t.net_pnl || 0), 0);
  const longWins = longTrades.filter((t) => (t.net_pnl || 0) > 0).length;
  const shortWins = shortTrades.filter((t) => (t.net_pnl || 0) > 0).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            Performance Analytics
          </h1>
          <p className="text-xs text-slate-400">
            Statistical breakdown of your trading expectancy, edge, and behavioral tendencies
          </p>
        </div>

        <Select
          value={filters.dateRange}
          onChange={(e) => setFilters({ dateRange: e.target.value as any })}
          className="w-40 text-xs h-9 bg-slate-900 border-slate-700"
        >
          <option value="all">All Historical Data</option>
          <option value="this_month">This Month</option>
          <option value="prev_month">Previous Month</option>
          <option value="this_year">This Year</option>
        </Select>
      </div>

      {/* Advanced Statistical KPI Matrix */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 space-y-1.5 border-slate-800 bg-slate-900/90">
          <span className="text-[11px] font-semibold text-slate-400">TRADING EXPECTANCY</span>
          <p className="text-xl font-bold font-mono text-emerald-400 tracking-tight">
            {formatCurrency(kpis.expectancy)}
          </p>
          <p className="text-[10px] text-slate-500">Average net profit per execution</p>
        </Card>

        <Card className="p-4 space-y-1.5 border-slate-800 bg-slate-900/90">
          <span className="text-[11px] font-semibold text-slate-400">WIN / LOSS RATIO</span>
          <p className="text-xl font-bold font-mono text-white tracking-tight">
            {kpis.winLossRatio.toFixed(2)} : 1
          </p>
          <p className="text-[10px] text-slate-500">
            Avg Win {formatCurrency(kpis.averageWinningTrade)} / Loss {formatCurrency(kpis.averageLosingTrade)}
          </p>
        </Card>

        <Card className="p-4 space-y-1.5 border-slate-800 bg-slate-900/90">
          <span className="text-[11px] font-semibold text-slate-400">RECOVERY FACTOR</span>
          <p className="text-xl font-bold font-mono text-blue-400 tracking-tight">
            {kpis.recoveryFactor.toFixed(2)}
          </p>
          <p className="text-[10px] text-slate-500">Net profit relative to max drawdown</p>
        </Card>

        <Card className="p-4 space-y-1.5 border-slate-800 bg-slate-900/90">
          <span className="text-[11px] font-semibold text-slate-400">MAX WIN STREAK</span>
          <p className="text-xl font-bold font-mono text-amber-400 tracking-tight">
            {kpis.consecutiveWinsMax} In a Row
          </p>
          <p className="text-[10px] text-slate-500">Max loss streak: {kpis.consecutiveLossesMax}</p>
        </Card>
      </div>

      {/* Charts Row: Day of Week & Market Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Day of Week Performance */}
        <Card className="p-5 border-slate-800 bg-slate-900/90">
          <CardHeader className="pb-2 border-b-0 mb-1">
            <CardTitle>Performance by Day of Week</CardTitle>
            <p className="text-xs text-slate-400">Identifies your best and worst execution days</p>
          </CardHeader>
          <div className="h-60 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dayOfWeekData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                <XAxis dataKey="day" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis
                  stroke="#64748B"
                  fontSize={11}
                  tickFormatter={(val) => `$${val}`}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: '#334155',
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                  }}
                  formatter={(val: any) => [formatCurrency(Number(val)), 'Net P&L']}
                />
                <Bar dataKey="pnl" radius={[4, 4, 0, 0]}>
                  {dayOfWeekData.map((entry, idx) => (
                    <Cell key={`day-${idx}`} fill={entry.pnl >= 0 ? '#16A34A' : '#DC2626'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Market Class Breakdown */}
        <Card className="p-5 border-slate-800 bg-slate-900/90">
          <CardHeader className="pb-2 border-b-0 mb-1">
            <CardTitle>Asset Class & Market Comparison</CardTitle>
            <p className="text-xs text-slate-400">Net profitability across different market products</p>
          </CardHeader>
          <div className="h-60 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={marketData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                <XAxis
                  type="number"
                  stroke="#64748B"
                  fontSize={11}
                  tickFormatter={(v) => `$${v}`}
                  tickLine={false}
                />
                <YAxis dataKey="market" type="category" stroke="#64748B" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: '#334155',
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                  }}
                  formatter={(val: any) => [formatCurrency(Number(val)), 'Net P&L']}
                />
                <Bar dataKey="pnl" radius={[0, 4, 4, 0]}>
                  {marketData.map((entry, idx) => (
                    <Cell key={`mkt-${idx}`} fill={entry.pnl >= 0 ? '#2563EB' : '#DC2626'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Long vs Short Comparison */}
      <Card className="p-5 border-slate-800 bg-slate-900/90">
        <CardHeader className="pb-2 border-b-0 mb-2">
          <CardTitle>Directional Performance (Long vs Short)</CardTitle>
          <p className="text-xs text-slate-400">Audit your bullish versus bearish edge</p>
        </CardHeader>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
          {/* Longs */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <Badge variant="profit" size="md">
                LONG TRADES
              </Badge>
              <span className="font-mono text-xs text-slate-400">{longTrades.length} Trades</span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-xl font-bold font-mono text-profit">
                {formatCurrency(longPnl)}
              </span>
              <span className="text-xs font-mono text-slate-300">
                Win Rate: {longTrades.length > 0 ? ((longWins / longTrades.length) * 100).toFixed(1) : 0}%
              </span>
            </div>
          </div>

          {/* Shorts */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <Badge variant="loss" size="md">
                SHORT TRADES
              </Badge>
              <span className="font-mono text-xs text-slate-400">{shortTrades.length} Trades</span>
            </div>
            <div className="flex items-baseline justify-between">
              <span
                className={`text-xl font-bold font-mono ${
                  shortPnl >= 0 ? 'text-profit' : 'text-loss'
                }`}
              >
                {formatCurrency(shortPnl)}
              </span>
              <span className="text-xs font-mono text-slate-300">
                Win Rate: {shortTrades.length > 0 ? ((shortWins / shortTrades.length) * 100).toFixed(1) : 0}%
              </span>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};
