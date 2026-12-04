import React, { useState } from 'react';
import {
  TestTubes,
  Plus,
  TrendingUp,
  Percent,
  Flame,
  Award,
  Layers,
} from 'lucide-react';
import { Card, CardTitle, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { useBacktestStore } from '../../store/watchlistStore';
import { useTradeStore } from '../../store/tradeStore';
import { formatCurrency } from '../../lib/utils';

export const BacktestingPage: React.FC = () => {
  const { backtests, addBacktest } = useBacktestStore();
  const { strategies, getPortfolioKpis } = useTradeStore();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const kpis = getPortfolioKpis();

  // New Backtest Experiment States
  const [title, setTitle] = useState('');
  const [instrument, setInstrument] = useState('');
  const [timeframe, setTimeframe] = useState('15m');
  const [periodStart, setPeriodStart] = useState('2025-01-01');
  const [periodEnd, setPeriodEnd] = useState('2025-12-31');
  const [totalTrades, setTotalTrades] = useState<number | ''>(50);
  const [winningTrades, setWinningTrades] = useState<number | ''>(32);
  const [profitFactor, setProfitFactor] = useState<number | ''>(2.2);
  const [netPnl, setNetPnl] = useState<number | ''>(8500);
  const [maxDrawdown, setMaxDrawdown] = useState<number | ''>(6.5);
  const [averageR, setAverageR] = useState<number | ''>(1.75);
  const [notes, setNotes] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !instrument || !totalTrades) return;

    const tot = Number(totalTrades);
    const win = Number(winningTrades) || 0;
    const loss = tot - win;
    const winRate = tot > 0 ? Number(((win / tot) * 100).toFixed(2)) : 0;

    addBacktest({
      title,
      instrument: instrument.toUpperCase(),
      timeframe,
      period_start: periodStart,
      period_end: periodEnd,
      total_trades: tot,
      winning_trades: win,
      losing_trades: loss,
      win_rate: winRate,
      profit_factor: Number(profitFactor) || 0,
      net_pnl: Number(netPnl) || 0,
      max_drawdown: Number(maxDrawdown) || 0,
      average_r: Number(averageR) || 0,
      notes,
    });

    setIsModalOpen(false);
    setTitle('');
    setInstrument('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
            Backtesting Research Lab
          </h1>
          <p className="text-xs text-slate-600">
            Log manual simulation data and compare historical expectancy against live execution
          </p>
        </div>

        <Button variant="primary" size="sm" onClick={() => setIsModalOpen(true)} className="text-xs font-bold bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white">
          <Plus className="h-3.5 w-3.5 mr-1" /> Log Backtest Run
        </Button>
      </div>

      {/* Comparison Banner: Backtest vs Actual Live */}
      <Card className="p-5 bg-gradient-to-r from-blue-50/90 to-orange-50/90 border-blue-200 space-y-4">
        <CardTitle className="text-blue-900">Hypothesis vs Live Execution Edge</CardTitle>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div className="p-3 rounded-xl bg-white/90 border border-slate-200">
            <span className="text-slate-500">Live Win Rate</span>
            <p className="text-base font-bold font-mono text-emerald-600 mt-1">{kpis.winRate}%</p>
          </div>
          <div className="p-3 rounded-xl bg-white/90 border border-slate-200">
            <span className="text-slate-500">Live Profit Factor</span>
            <p className="text-base font-bold font-mono text-blue-600 mt-1">{kpis.profitFactor.toFixed(2)}</p>
          </div>
          <div className="p-3 rounded-xl bg-white/90 border border-slate-200">
            <span className="text-slate-500">Live Avg R-Multiple</span>
            <p className="text-base font-bold font-mono text-slate-900 mt-1">+{kpis.averageRMultiple}R</p>
          </div>
          <div className="p-3 rounded-xl bg-white/90 border border-slate-200">
            <span className="text-slate-500">Live Max Drawdown</span>
            <p className="text-base font-bold font-mono text-red-600 mt-1">-{kpis.maxDrawdownPct}%</p>
          </div>
        </div>
      </Card>

      {/* Backtest Experiments Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {backtests.map((bt) => (
          <Card key={bt.id} className="p-5 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  {bt.timeframe} • {bt.instrument}
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">{bt.title}</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Period: {bt.period_start} to {bt.period_end}
                </p>
              </div>
              <Badge variant="profit" size="md" className="font-mono font-bold">
                {formatCurrency(bt.net_pnl)}
              </Badge>
            </div>

            <div className="grid grid-cols-4 gap-2 text-center text-xs">
              <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] text-slate-500">Trades</span>
                <p className="font-mono font-bold text-slate-900 mt-0.5">{bt.total_trades}</p>
              </div>
              <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] text-slate-500">Win Rate</span>
                <p className="font-mono font-bold text-emerald-600 mt-0.5">{bt.win_rate}%</p>
              </div>
              <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] text-slate-500">PF</span>
                <p className="font-mono font-bold text-blue-600 mt-0.5">{bt.profit_factor}</p>
              </div>
              <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] text-slate-500">Avg R</span>
                <p className="font-mono font-bold text-slate-900 mt-0.5">+{bt.average_r}R</p>
              </div>
            </div>

            {bt.notes && (
              <p className="text-xs text-slate-600 italic p-3 rounded-xl bg-slate-50 border border-slate-200 leading-relaxed">
                "{bt.notes}"
              </p>
            )}
          </Card>
        ))}
      </div>

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Record Backtest Run"
        description="Log simulated strategy results to measure edge degradation over time"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Experiment Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. 5m Breakout Test on QQQ 2025"
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Instrument / Ticker"
              value={instrument}
              onChange={(e) => setInstrument(e.target.value.toUpperCase())}
              placeholder="e.g. SPY, NQ, BTC"
              required
            />
            <Input
              label="Timeframe"
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value)}
              placeholder="5m, 15m, 1h"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Test Period Start"
              type="date"
              value={periodStart}
              onChange={(e) => setPeriodStart(e.target.value)}
            />
            <Input
              label="Test Period End"
              type="date"
              value={periodEnd}
              onChange={(e) => setPeriodEnd(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Input
              label="Total Sample Size"
              type="number"
              value={totalTrades}
              onChange={(e) => setTotalTrades(Number(e.target.value))}
              required
            />
            <Input
              label="Winning Trades"
              type="number"
              value={winningTrades}
              onChange={(e) => setWinningTrades(Number(e.target.value))}
            />
            <Input
              label="Net P&L ($)"
              type="number"
              value={netPnl}
              onChange={(e) => setNetPnl(Number(e.target.value))}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Observations & Sample Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white p-2 text-xs text-slate-900"
            />
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-100">
            <Button type="submit" variant="primary" size="sm">
              Save Backtest Run
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
