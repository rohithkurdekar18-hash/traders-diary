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
import { formatCurrency, formatPercent } from '../../lib/utils';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { accounts, selectedAccountId } = useAccountStore();
  const { filters, setFilters, getFilteredTrades, getPortfolioKpis, strategies } = useTradeStore();

  const selectedAccount = accounts.find((a) => a.id === selectedAccountId) || accounts[0];
  const initialCap = selectedAccount ? selectedAccount.initial_balance : 50000;
  const kpis = getPortfolioKpis(initialCap);
  const trades = getFilteredTrades();

  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];

  const todayPnl = trades
    .filter((t) => t.exit_date?.startsWith(todayStr) || t.entry_date.startsWith(todayStr))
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

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
            Trading Dashboard
          </h1>
          <p className="text-xs text-slate-600">
            Account overview for {selectedAccount?.account_name || 'Primary Trading'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Select
            value={filters.dateRange}
            onChange={(e) => setFilters({ dateRange: e.target.value as any })}
            className="w-36 text-xs h-9 bg-white border-slate-300"
          >
            <option value="all">All Time</option>
            <option value="this_month">This Month</option>
            <option value="this_year">This Year</option>
          </Select>

          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/add-trade')}
            className="h-9 text-xs font-bold bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white shadow-sm"
          >
            <Plus className="h-4 w-4 mr-1" /> Add Trade
          </Button>
        </div>
      </div>

      {/* 4 Main Score Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Equity */}
        <div className="p-5 rounded-2xl bg-white/90 border border-slate-200/90 shadow-sm space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase">ACCOUNT EQUITY</span>
            <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
              <DollarSign className="h-4 w-4" />
            </div>
          </div>
          <p className="text-2xl font-bold font-mono text-slate-900 tracking-tight">
            {formatCurrency(currentEquity, selectedAccount?.currency)}
          </p>
          <span className="text-[11px] text-slate-500 block">
            Start: {formatCurrency(initialCap, selectedAccount?.currency)}
          </span>
        </div>

        {/* Net Profit */}
        <div
          className={`p-5 rounded-2xl border shadow-sm space-y-1 ${
            kpis.totalNetPnl >= 0 ? 'bg-emerald-50/90 border-emerald-200' : 'bg-red-50/90 border-red-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase">NET PROFIT / LOSS</span>
            <div
              className={`p-1.5 rounded-lg ${
                kpis.totalNetPnl >= 0 ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
              }`}
            >
              {kpis.totalNetPnl >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span
              className={`text-2xl font-bold font-mono tracking-tight ${
                kpis.totalNetPnl >= 0 ? 'text-emerald-700' : 'text-red-700'
              }`}
            >
              {formatCurrency(kpis.totalNetPnl, selectedAccount?.currency)}
            </span>
          </div>
          <span className="text-[11px] font-medium text-slate-600 block">
            {formatPercent((kpis.totalNetPnl / initialCap) * 100)} Net Gain
          </span>
        </div>

        {/* Win Rate */}
        <div className="p-5 rounded-2xl bg-white/90 border border-slate-200/90 shadow-sm space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase">WIN RATE</span>
            <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
              <Percent className="h-4 w-4" />
            </div>
          </div>
          <p className="text-2xl font-bold font-mono text-emerald-600 tracking-tight">
            {kpis.winRate.toFixed(1)}%
          </p>
          <span className="text-[11px] text-slate-500 block">
            {kpis.winningTrades} Wins / {kpis.losingTrades} Losses
          </span>
        </div>

        {/* Profit Factor */}
        <div className="p-5 rounded-2xl bg-white/90 border border-slate-200/90 shadow-sm space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase">PROFIT FACTOR</span>
            <div className="p-1.5 rounded-lg bg-orange-50 text-orange-600">
              <Flame className="h-4 w-4" />
            </div>
          </div>
          <p className="text-2xl font-bold font-mono text-slate-900 tracking-tight">
            {kpis.profitFactor.toFixed(2)}
          </p>
          <span className="text-[11px] text-slate-500 block">
            {kpis.closedTrades} Closed executions
          </span>
        </div>
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Equity Curve */}
        <Card className="lg:col-span-2 p-5 bg-white/90 border-slate-200/90 shadow-sm">
          <div className="flex items-center justify-between pb-3 mb-2 border-b border-slate-100">
            <div>
              <CardTitle>Equity Growth Curve</CardTitle>
              <p className="text-xs text-slate-500">Cumulative balance based on executed trades</p>
            </div>
            <Badge variant="profit" size="sm">
              +{formatCurrency(kpis.totalNetPnl)}
            </Badge>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={kpis.equityCurve}>
                <defs>
                  <linearGradient id="lightEquityGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="date" stroke="#94A3B8" fontSize={11} tickLine={false} />
                <YAxis
                  stroke="#94A3B8"
                  fontSize={11}
                  domain={['dataMin - 500', 'dataMax + 500']}
                  tickFormatter={(val) => `$${val.toLocaleString()}`}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E2E8F0',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  }}
                  formatter={(val: any) => [`$${Number(val).toLocaleString()}`, 'Equity']}
                />
                <Area
                  type="monotone"
                  dataKey="equity"
                  stroke="#2563EB"
                  strokeWidth={2.5}
                  fill="url(#lightEquityGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Win/Loss Pie */}
        <Card className="p-5 bg-white/90 border-slate-200/90 shadow-sm flex flex-col justify-between">
          <div>
            <div className="pb-3 mb-2 border-b border-slate-100">
              <CardTitle>Outcome Ratio</CardTitle>
              <p className="text-xs text-slate-500">Wins vs Losses breakdown</p>
            </div>

            <div className="h-44 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPie>
                  <Pie
                    data={winLossData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={65}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {winLossData.map((entry, index) => (
                      <Cell key={`pie-cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </RechartsPie>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-600">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Winning Trades:
              </span>
              <span className="font-mono font-bold text-slate-900">{kpis.winningTrades}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-600">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500" /> Losing Trades:
              </span>
              <span className="font-mono font-bold text-slate-900">{kpis.losingTrades}</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Recent Trades Table */}
      <Card className="p-5 bg-white/90 border-slate-200/90 shadow-sm">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <CardTitle>Recent Trades</CardTitle>
            <p className="text-xs text-slate-500">Your latest logged market executions</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/journal')}
            className="text-xs bg-white border-slate-300 text-slate-700"
          >
            Open Trade Journal <ArrowUpRight className="h-3.5 w-3.5 ml-1" />
          </Button>
        </div>

        <div className="overflow-x-auto pt-1">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Symbol</th>
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3 text-right">Buy Price</th>
                <th className="py-2.5 px-3 text-right">Sell Price</th>
                <th className="py-2.5 px-3 text-right">Profit / Loss</th>
                <th className="py-2.5 px-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentTrades.map((t) => {
                const isProfitable = (t.net_pnl || 0) >= 0;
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
                    <td className="py-3 px-3">
                      <Badge
                        variant={t.direction === 'long' ? 'profit' : 'loss'}
                        size="sm"
                        className="uppercase"
                      >
                        {t.direction === 'long' ? 'Buy' : 'Short'}
                      </Badge>
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-slate-700">
                      ${t.entry_price.toFixed(2)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-slate-700">
                      {t.exit_price ? `$${t.exit_price.toFixed(2)}` : 'Open'}
                    </td>
                    <td
                      className={`py-3 px-3 text-right font-mono font-bold ${
                        isProfitable ? 'text-emerald-600' : 'text-red-600'
                      }`}
                    >
                      {formatCurrency(t.net_pnl)}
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
