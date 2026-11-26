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
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            Performance Reports & Audits
          </h1>
          <p className="text-xs text-slate-400">
            Comprehensive audit reports on execution quality, expectancy, and portfolio return
          </p>
        </div>
      </div>

      {/* KPI Performance Summary */}
      <Card className="p-5 border-slate-800 bg-slate-900/90 space-y-4">
        <CardTitle>Executive Summary Audit</CardTitle>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs pt-2">
          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-slate-400">Total Net P&L</span>
            <p className={`text-lg font-bold font-mono mt-1 ${kpis.totalNetPnl >= 0 ? 'text-profit' : 'text-loss'}`}>
              {formatCurrency(kpis.totalNetPnl)}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-slate-400">Win Rate</span>
            <p className="text-lg font-bold font-mono text-emerald-400 mt-1">{kpis.winRate}%</p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-slate-400">Profit Factor</span>
            <p className="text-lg font-bold font-mono text-blue-400 mt-1">{kpis.profitFactor.toFixed(2)}</p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-slate-400">Max Drawdown</span>
            <p className="text-lg font-bold font-mono text-loss mt-1">-{formatCurrency(kpis.maxDrawdown)}</p>
          </div>
        </div>
      </Card>

      {/* Monthly Performance Table */}
      <Card className="p-0 border-slate-800 bg-slate-900/90 overflow-hidden">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <CardTitle>Strategy Efficiency Report</CardTitle>
          <span className="text-xs text-slate-400">{strategies.length} Defined Setups</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/40 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">Strategy</th>
                <th className="py-3 px-4">Timeframe</th>
                <th className="py-3 px-4">Market</th>
                <th className="py-3 px-4 text-right">Trades</th>
                <th className="py-3 px-4 text-right">Win Rate</th>
                <th className="py-3 px-4 text-right">Target RR</th>
                <th className="py-3 px-4 text-right">Net Return</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {strategies.map((strat) => {
                const stratTrades = trades.filter((t) => t.strategy_id === strat.id);
                const closedTrades = stratTrades.filter((t) => t.status === 'closed');
                const wins = closedTrades.filter((t) => (t.net_pnl || 0) > 0).length;
                const net = closedTrades.reduce((sum, t) => sum + (t.net_pnl || 0), 0);
                const winRate = closedTrades.length > 0 ? (wins / closedTrades.length) * 100 : 0;

                return (
                  <tr key={strat.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-white">{strat.name}</td>
                    <td className="py-3.5 px-4 text-slate-400 font-mono">{strat.timeframe || '15m'}</td>
                    <td className="py-3.5 px-4 uppercase text-slate-400 text-[11px]">{strat.market}</td>
                    <td className="py-3.5 px-4 text-right font-mono text-slate-200">{closedTrades.length}</td>
                    <td className="py-3.5 px-4 text-right font-mono text-emerald-400 font-semibold">{winRate.toFixed(1)}%</td>
                    <td className="py-3.5 px-4 text-right font-mono text-blue-400 font-bold">1:{strat.expected_rr}</td>
                    <td className={`py-3.5 px-4 text-right font-mono font-bold ${net >= 0 ? 'text-profit' : 'text-loss'}`}>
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
