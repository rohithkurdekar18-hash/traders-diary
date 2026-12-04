import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Percent,
  Activity,
  Award,
  ShieldAlert,
  Flame,
  Plus,
  ArrowUpRight,
} from 'lucide-react';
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
  PieChart as RechartsPie,
  Pie,
} from 'recharts';
import { Card, CardTitle, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Select } from '../../components/ui/Input';
import { useTradeStore } from '../../store/tradeStore';
import { useAccountStore } from '../../store/accountStore';
import { formatCurrency, formatPercent, formatPrice, getMarketLabel, getTradeCurrency } from '../../lib/utils';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { accounts, selectedAccountId } = useAccountStore();
  const { filters, setFilters, getFilteredTrades, getPortfolioKpis, strategies } = useTradeStore();

  const selectedAccount = accounts.find((a) => a.id === selectedAccountId) || accounts[0];
  const initialCap = selectedAccount ? selectedAccount.initial_balance : 50000;
  const kpis = getPortfolioKpis(initialCap);
  const trades = getFilteredTrades();

  // Calculated today's P&L and monthly P&L from filtered records
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const thisMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  const todayPnl = trades
    .filter((t) => t.exit_date?.startsWith(todayStr) || t.entry_date.startsWith(todayStr))
    .reduce((sum, t) => sum + (t.net_pnl || 0), 0);

  const monthPnl = trades
    .filter((t) => t.exit_date?.startsWith(thisMonthStr) || t.entry_date.startsWith(thisMonthStr))
    .reduce((sum, t) => sum + (t.net_pnl || 0), 0);

  const currentEquity = initialCap + kpis.totalNetPnl;
  const recentTrades = trades.slice(0, 5);

  const winLossData = [
    { name: 'Wins', value: kpis.winningTrades, color: '#16A34A' },
    { name: 'Losses', value: kpis.losingTrades, color: '#DC2626' },
    { name: 'Breakeven', value: kpis.breakevenTrades, color: '#94A3B8' },
  ];

  // Daily P&L chart data
  const dailyPnlMap: Record<string, number> = {};
  trades.forEach((t) => {
    const d = t.exit_date ? t.exit_date.split('T')[0] : t.entry_date.split('T')[0];
    dailyPnlMap[d] = (dailyPnlMap[d] || 0) + (t.net_pnl || 0);
  });

  const dailyPnlData = Object.entries(dailyPnlMap)
    .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
    .map(([date, pnl]) => ({
      date: new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      pnl: Number(pnl.toFixed(2)),
    }));

  // Best & worst strategy
  const stratPnlMap: Record<string, { name: string; pnl: number; count: number }> = {};
  trades.forEach((t) => {
    const strat = strategies.find((s) => s.id === t.strategy_id);
    const sName = strat ? strat.name : 'Discretionary';
    if (!stratPnlMap[sName]) stratPnlMap[sName] = { name: sName, pnl: 0, count: 0 };
    stratPnlMap[sName].pnl += t.net_pnl || 0;
    stratPnlMap[sName].count += 1;
  });

  const stratList = Object.values(stratPnlMap).sort((a, b) => b.pnl - a.pnl);
  const bestStrategy = stratList.length > 0 ? stratList[0] : null;
  const worstStrategy = stratList.length > 1 ? stratList[stratList.length - 1] : null;

  return (
    <div className="space-y-6">
      {/* Top Banner & Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
            Trading Dashboard
          </h1>
          <p className="text-xs text-slate-600">
            Performance analytics for {selectedAccount?.account_name || 'All Accounts'}
          </p>
        </div>

        {/* Global Date & Market Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={filters.dateRange}
            onChange={(e) => setFilters({ dateRange: e.target.value as any })}
            className="w-36 text-xs h-9 bg-white border-slate-300"
          >
            <option value="all">All Time</option>
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="this_week">This Week</option>
            <option value="this_month">This Month</option>
            <option value="prev_month">Previous Month</option>
            <option value="this_year">This Year</option>
          </Select>

          <Select
            value={filters.market || 'all'}
            onChange={(e) => setFilters({ market: e.target.value as any })}
            className="w-40 text-xs h-9 bg-white border-slate-300"
          >
            <option value="all">All Markets</option>
            <optgroup label="Indian Market (INR ₹)">
              <option value="indian_stocks">Indian Stocks</option>
              <option value="indian_options">Indian Options</option>
              <option value="indian_futures">Indian Futures</option>
              <option value="indian_commodities">MCX Commodities</option>
            </optgroup>
            <optgroup label="Crypto & Forex (USD $)">
              <option value="crypto">Crypto</option>
              <option value="forex">Forex Pairs</option>
            </optgroup>
            <optgroup label="Global Markets (USD $)">
              <option value="stocks">Global Stocks</option>
              <option value="options">Global Options</option>
              <option value="futures">Global Futures</option>
              <option value="commodities">Global Commodities</option>
            </optgroup>
          </Select>

          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/add-trade')}
            className="h-9 text-xs font-bold bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white shadow-sm"
          >
            <Plus className="h-3.5 w-3.5 mr-1" /> Log Trade
          </Button>
        </div>
      </div>

      {/* 8 Primary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Total Account Equity */}
        <Card className="p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase">ACCOUNT EQUITY</span>
            <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
              <DollarSign className="h-4 w-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xl font-bold font-mono text-slate-900 tracking-tight">
              {formatCurrency(currentEquity, selectedAccount?.currency)}
            </span>
          </div>
          <div className="text-[11px] text-slate-500 flex items-center gap-1">
            <span>Start:</span>
            <span className="font-mono text-slate-700 font-semibold">
              {formatCurrency(initialCap, selectedAccount?.currency)}
            </span>
          </div>
        </Card>

        {/* 2. Total Net Realized P&L */}
        <Card className="p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase">NET REALIZED P&L</span>
            <div
              className={`p-1.5 rounded-lg ${
                kpis.totalNetPnl >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
              }`}
            >
              {kpis.totalNetPnl >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span
              className={`text-xl font-bold font-mono tracking-tight ${
                kpis.totalNetPnl >= 0 ? 'text-emerald-600' : 'text-red-600'
              }`}
            >
              {formatCurrency(kpis.totalNetPnl, selectedAccount?.currency)}
            </span>
            <span
              className={`text-xs font-semibold font-mono ${
                kpis.totalNetPnl >= 0 ? 'text-emerald-600' : 'text-red-600'
              }`}
            >
              {formatPercent((kpis.totalNetPnl / initialCap) * 100)}
            </span>
          </div>
          <div className="text-[11px] text-slate-500">Fees: {formatCurrency(kpis.totalCharges)}</div>
        </Card>

        {/* 3. Today's Net P&L */}
        <Card className="p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase">TODAY'S P&L</span>
            <div className="p-1.5 rounded-lg bg-slate-100 text-slate-600">
              <Activity className="h-4 w-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span
              className={`text-xl font-bold font-mono tracking-tight ${
                todayPnl >= 0 ? 'text-emerald-600' : 'text-red-600'
              }`}
            >
              {formatCurrency(todayPnl, selectedAccount?.currency)}
            </span>
          </div>
          <div className="text-[11px] text-slate-500">This Month: {formatCurrency(monthPnl)}</div>
        </Card>

        {/* 4. Win Rate */}
        <Card className="p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase">WIN RATE</span>
            <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
              <Percent className="h-4 w-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xl font-bold font-mono text-emerald-600 tracking-tight">
              {kpis.winRate.toFixed(1)}%
            </span>
            <span className="text-xs text-slate-600 font-semibold">
              {kpis.winningTrades}W / {kpis.losingTrades}L
            </span>
          </div>
          <div className="text-[11px] text-slate-500">
            {kpis.closedTrades} Closed | {kpis.openTrades} Open
          </div>
        </Card>

        {/* 5. Profit Factor */}
        <Card className="p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase">PROFIT FACTOR</span>
            <div className="p-1.5 rounded-lg bg-orange-50 text-orange-600">
              <Flame className="h-4 w-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xl font-bold font-mono text-slate-900 tracking-tight">
              {kpis.profitFactor.toFixed(2)}
            </span>
            <span className="text-xs text-emerald-600 font-semibold">
              {kpis.profitFactor > 1.5 ? 'Strong Edge' : 'Normal Edge'}
            </span>
          </div>
          <div className="text-[11px] text-slate-500">
            Gross Win: {formatCurrency(kpis.grossProfit)}
          </div>
        </Card>

        {/* 6. Average R-Multiple */}
        <Card className="p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase">AVG R-MULTIPLE</span>
            <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
              <Award className="h-4 w-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xl font-bold font-mono text-slate-900 tracking-tight">
              {kpis.averageRMultiple > 0 ? `+${kpis.averageRMultiple.toFixed(2)}R` : `${kpis.averageRMultiple.toFixed(2)}R`}
            </span>
            <span className="text-xs text-slate-500 font-mono font-semibold">
              Exp: {formatCurrency(kpis.expectancy)}
            </span>
          </div>
          <div className="text-[11px] text-slate-500">
            Avg Win: {formatCurrency(kpis.averageWinningTrade)}
          </div>
        </Card>

        {/* 7. Max Drawdown */}
        <Card className="p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase">MAX DRAWDOWN</span>
            <div className="p-1.5 rounded-lg bg-red-50 text-red-600">
              <ShieldAlert className="h-4 w-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xl font-bold font-mono text-red-600 tracking-tight">
              -{formatCurrency(kpis.maxDrawdown)}
            </span>
            <span className="text-xs font-mono text-red-600 font-semibold">
              -{kpis.maxDrawdownPct.toFixed(2)}%
            </span>
          </div>
          <div className="text-[11px] text-slate-500">
            Recovery Factor: {kpis.recoveryFactor.toFixed(2)}
          </div>
        </Card>

        {/* 8. Discipline Score & Streak */}
        <Card className="p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase">DISCIPLINE SCORE</span>
            <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
              <Award className="h-4 w-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xl font-bold font-mono text-emerald-600 tracking-tight">
              92 / 100
            </span>
            <span className="text-xs text-slate-700 font-medium">
              Streak: <span className="text-orange-600 font-bold">{kpis.consecutiveWinsMax} Wins</span>
            </span>
          </div>
          <div className="text-[11px] text-slate-500">Rules strictly respected</div>
        </Card>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Equity Curve (2 cols) */}
        <Card className="lg:col-span-2 p-5">
          <CardHeader className="flex flex-row items-center justify-between pb-2 mb-2 border-b-0">
            <div>
              <CardTitle>Equity Growth Curve</CardTitle>
              <p className="text-xs text-slate-500">Cumulative account equity based on closed executions</p>
            </div>
            <Badge variant="profit" size="sm">
              +{formatCurrency(kpis.totalNetPnl)} Net Return
            </Badge>
          </CardHeader>

          <div className="h-72 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={kpis.equityCurve} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="equityGradLight" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="date" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis
                  stroke="#64748B"
                  fontSize={11}
                  domain={['dataMin - 1000', 'dataMax + 1000']}
                  tickFormatter={(val) => `$${val.toLocaleString()}`}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E2E8F0',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                  }}
                  formatter={(value: any) => [`$${Number(value).toLocaleString()}`, 'Account Equity']}
                />
                <Area
                  type="monotone"
                  dataKey="equity"
                  stroke="#2563EB"
                  strokeWidth={2.5}
                  fill="url(#equityGradLight)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Win/Loss & Edge Distribution (1 col) */}
        <Card className="p-5 flex flex-col justify-between">
          <div>
            <CardHeader className="pb-2 mb-2 border-b-0">
              <CardTitle>Outcome Distribution</CardTitle>
              <p className="text-xs text-slate-500">Winning vs Losing Trade Ratio</p>
            </CardHeader>

            <div className="h-48 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPie>
                  <Pie
                    data={winLossData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {winLossData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#E2E8F0',
                      borderRadius: '0.5rem',
                      fontSize: '12px',
                    }}
                  />
                </RechartsPie>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 text-slate-600">
                <span className="h-2.5 w-2.5 rounded-full bg-profit" /> Winning Trades:
              </span>
              <span className="font-mono font-bold text-slate-900">
                {kpis.winningTrades} ({kpis.winRate}%)
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 text-slate-600">
                <span className="h-2.5 w-2.5 rounded-full bg-loss" /> Losing Trades:
              </span>
              <span className="font-mono font-bold text-slate-900">
                {kpis.losingTrades} ({kpis.lossRate}%)
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 text-slate-600">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-400" /> Breakeven:
              </span>
              <span className="font-mono font-bold text-slate-900">{kpis.breakevenTrades}</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Daily P&L & Strategy Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily P&L Bars (2 cols) */}
        <Card className="lg:col-span-2 p-5">
          <CardHeader className="flex flex-row items-center justify-between pb-2 mb-2 border-b-0">
            <div>
              <CardTitle>Daily Realized P&L</CardTitle>
              <p className="text-xs text-slate-500">Net daily return after commissions and fees</p>
            </div>
          </CardHeader>
          <div className="h-56 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyPnlData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="date" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis
                  stroke="#64748B"
                  fontSize={11}
                  tickFormatter={(val) => `$${val}`}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E2E8F0',
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                  }}
                  formatter={(value: any) => [`${formatCurrency(Number(value))}`, 'Net P&L']}
                />
                <Bar dataKey="pnl" radius={[4, 4, 0, 0]}>
                  {dailyPnlData.map((entry, index) => (
                    <Cell key={`bar-${index}`} fill={entry.pnl >= 0 ? '#16A34A' : '#DC2626'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Strategy Edge Breakdown (1 col) */}
        <div className="space-y-4">
          <Card className="p-4">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              TOP PERFORMING SETUP
            </span>
            <div className="mt-2 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-slate-900">
                  {bestStrategy ? bestStrategy.name : 'No recorded setups'}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  {bestStrategy ? `${bestStrategy.count} recorded trades` : '-'}
                </p>
              </div>
              <Badge variant="profit" size="md" className="font-mono">
                {bestStrategy ? formatCurrency(bestStrategy.pnl) : '$0'}
              </Badge>
            </div>
          </Card>

          <Card className="p-4">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              SETUP TO REVIEW / OPTIMIZE
            </span>
            <div className="mt-2 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-slate-900">
                  {worstStrategy ? worstStrategy.name : 'All strategies positive'}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  {worstStrategy ? `${worstStrategy.count} recorded trades` : '-'}
                </p>
              </div>
              <Badge variant={worstStrategy && worstStrategy.pnl < 0 ? 'loss' : 'default'} size="md" className="font-mono">
                {worstStrategy ? formatCurrency(worstStrategy.pnl) : '$0'}
              </Badge>
            </div>
          </Card>

          <Card className="p-4 bg-gradient-to-br from-blue-50 to-orange-50 border-blue-200 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-blue-800">AI Assistant Review Available</p>
              <p className="text-[11px] text-slate-600 mt-0.5">Analyze your trade patterns & edge</p>
            </div>
            <Button variant="primary" size="sm" onClick={() => navigate('/ai-assistant')}>
              Ask AI
            </Button>
          </Card>
        </div>
      </div>

      {/* Recent Trades Table */}
      <Card className="p-5">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <CardTitle>Recent Journal Records</CardTitle>
            <p className="text-xs text-slate-500">Latest executed setups and trades</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => navigate('/journal')} className="text-xs">
            View All in Journal <ArrowUpRight className="h-3.5 w-3.5 ml-1" />
          </Button>
        </div>

        <div className="overflow-x-auto pt-2">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Symbol</th>
                <th className="py-2.5 px-3">Market</th>
                <th className="py-2.5 px-3">Direction</th>
                <th className="py-2.5 px-3 text-right">Entry</th>
                <th className="py-2.5 px-3 text-right">Exit</th>
                <th className="py-2.5 px-3 text-right">Net P&L</th>
                <th className="py-2.5 px-3 text-right">R-Multiple</th>
                <th className="py-2.5 px-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {recentTrades.map((t) => {
                const isProfitable = (t.net_pnl || 0) >= 0;
                const tCurrency = getTradeCurrency(t);
                return (
                  <tr
                    key={t.id}
                    onClick={() => navigate('/journal')}
                    className="hover:bg-slate-50 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-3 text-slate-500">
                      {new Date(t.entry_date).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-3 font-bold text-slate-900">{t.symbol}</td>
                    <td className="py-3 px-3 uppercase text-slate-500 text-[11px]">
                      {getMarketLabel(t.market)} ({tCurrency})
                    </td>
                    <td className="py-3 px-3">
                      <Badge
                        variant={t.direction === 'long' ? 'profit' : 'loss'}
                        size="sm"
                        className="uppercase"
                      >
                        {t.direction}
                      </Badge>
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-slate-700">
                      {formatPrice(t.entry_price, tCurrency)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-slate-700">
                      {t.exit_price !== undefined && t.exit_price !== null ? formatPrice(t.exit_price, tCurrency) : '—'}
                    </td>
                    <td
                      className={`py-3 px-3 text-right font-mono font-bold ${
                        isProfitable ? 'text-emerald-600' : 'text-red-600'
                      }`}
                    >
                      {formatCurrency(t.net_pnl, tCurrency)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-slate-700">
                      {t.actual_r_multiple !== undefined ? `${t.actual_r_multiple > 0 ? '+' : ''}${t.actual_r_multiple.toFixed(2)}R` : '—'}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <Badge
                        variant={t.status === 'closed' ? (isProfitable ? 'profit' : 'loss') : 'info'}
                        size="sm"
                        className="uppercase"
                      >
                        {t.status}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
