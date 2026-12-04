import React from 'react';
import {
  FileText,
  Download,
  Calendar,
  TrendingUp,
  Percent,
  Flame,
  Award,
} from 'lucide-react';
import { Card, CardTitle, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useTradeStore } from '../../store/tradeStore';
import { useAccountStore } from '../../store/accountStore';
import { formatCurrency, formatPercent } from '../../lib/utils';

export const ReportsPage: React.FC = () => {
  const { trades, strategies, getPortfolioKpis } = useTradeStore();
  const { accounts, selectedAccountId } = useAccountStore();

  const selectedAccount = accounts.find((a) => a.id === selectedAccountId) || accounts[0];
  const initialCap = selectedAccount ? selectedAccount.initial_balance : 50000;
  const kpis = getPortfolioKpis(initialCap);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
            Performance Reports & Audits
          </h1>
          <p className="text-xs text-slate-600">
            Comprehensive audit reports on execution quality, expectancy, and portfolio return
          </p>
        </div>
      </div>

      {/* KPI Performance Summary */}
      <Card className="p-5 space-y-4">
        <CardTitle>Executive Summary Audit</CardTitle>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs pt-2">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-slate-500">Total Net P&L</span>
            <p className={`text-lg font-bold font-mono mt-1 ${kpis.totalNetPnl >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
              {formatCurrency(kpis.totalNetPnl)}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-slate-500">Win Rate</span>
            <p className="text-lg font-bold font-mono text-emerald-600 mt-1">{kpis.winRate}%</p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-slate-500">Profit Factor</span>
            <p className="text-lg font-bold font-mono text-blue-600 mt-1">{kpis.profitFactor.toFixed(2)}</p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-slate-500">Max Drawdown</span>
            <p className="text-lg font-bold font-mono text-red-600 mt-1">-{formatCurrency(kpis.maxDrawdown)}</p>
          </div>
        </div>
      </Card>

      {/* Monthly Performance Table */}
      <Card className="p-0 overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <CardTitle>Strategy Efficiency Report</CardTitle>
          <span className="text-xs text-slate-500">{strategies.length} Defined Setups</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-4">Strategy</th>
                <th className="py-3 px-4">Timeframe</th>
                <th className="py-3 px-4">Market</th>
                <th className="py-3 px-4 text-right">Trades</th>
                <th className="py-3 px-4 text-right">Win Rate</th>
                <th className="py-3 px-4 text-right">Target RR</th>
                <th className="py-3 px-4 text-right">Net Return</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {strategies.map((strat) => {
                const stratTrades = trades.filter((t) => t.strategy_id === strat.id);
                const closedTrades = stratTrades.filter((t) => t.status === 'closed');
                const wins = closedTrades.filter((t) => (t.net_pnl || 0) > 0).length;
                const net = closedTrades.reduce((sum, t) => sum + (t.net_pnl || 0), 0);
                const winRate = closedTrades.length > 0 ? (wins / closedTrades.length) * 100 : 0;

                return (
                  <tr key={strat.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-900">{strat.name}</td>
                    <td className="py-3.5 px-4 text-slate-500 font-mono">{strat.timeframe || '15m'}</td>
                    <td className="py-3.5 px-4 uppercase text-slate-500 text-[11px]">{strat.market}</td>
                    <td className="py-3.5 px-4 text-right font-mono text-slate-800">{closedTrades.length}</td>
                    <td className="py-3.5 px-4 text-right font-mono text-emerald-600 font-semibold">{winRate.toFixed(1)}%</td>
                    <td className="py-3.5 px-4 text-right font-mono text-blue-600 font-bold">1:{strat.expected_rr}</td>
                    <td className={`py-3.5 px-4 text-right font-mono font-bold ${net >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                      {formatCurrency(net)}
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
