import React, { useState } from 'react';
import {
  Compass,
  Plus,
  TrendingUp,
  Target,
  Award,
  Layers,
  Trash2,
  CheckCircle2,
} from 'lucide-react';
import { Card, CardTitle, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { useTradeStore } from '../../store/tradeStore';
import { formatCurrency, formatPercent } from '../../lib/utils';
import { MarketType } from '../../types/calculations.types';

export const StrategyLibraryPage: React.FC = () => {
  const { strategies, trades, createStrategy, deleteStrategy } = useTradeStore();
  const [isModalOpen, setIsModalOpen] = useState(false);

  // New Strategy Form States
  const [name, setName] = useState('');
  const [market, setMarket] = useState<MarketType>('stocks');
  const [timeframe, setTimeframe] = useState('15m');
  const [description, setDescription] = useState('');
  const [entryConditions, setEntryConditions] = useState('');
  const [exitConditions, setExitConditions] = useState('');
  const [stopLossRules, setStopLossRules] = useState('');
  const [targetRules, setTargetRules] = useState('');
  const [expectedRR, setExpectedRR] = useState<number>(2.0);
  const [winRateTarget, setWinRateTarget] = useState<number>(60);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    await createStrategy({
      name,
      market,
      timeframe,
      description,
      entry_conditions: entryConditions,
      exit_conditions: exitConditions,
      stop_loss_rules: stopLossRules,
      target_rules: targetRules,
      expected_rr: expectedRR,
      win_rate_target: winRateTarget,
      is_active: true,
    });

    setIsModalOpen(false);
    setName('');
    setDescription('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
            Strategy Playbook & Library
          </h1>
          <p className="text-xs text-slate-600">
            Define systemized setups, rules of engagement, and benchmark edge expectancy
          </p>
        </div>

        <Button variant="primary" size="sm" onClick={() => setIsModalOpen(true)} className="text-xs font-bold bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white">
          <Plus className="h-3.5 w-3.5 mr-1" /> New Trading Strategy
        </Button>
      </div>

      {/* Strategies Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {strategies.map((strat, idx) => {
          // Compute strategy specific performance from trades
          const stratTrades = trades.filter((t) => t.strategy_id === strat.id);
          const closedStratTrades = stratTrades.filter((t) => t.status === 'closed');
          const stratWins = closedStratTrades.filter((t) => (t.net_pnl || 0) > 0).length;
          const stratNetPnl = closedStratTrades.reduce((sum, t) => sum + (t.net_pnl || 0), 0);
          const stratWinRate = closedStratTrades.length > 0 ? (stratWins / closedStratTrades.length) * 100 : 0;

          return (
            <Card key={strat.id} className="p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">
                      SETUP #{idx + 1} • {strat.timeframe || '15M'}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 mt-0.5">{strat.name}</h3>
                  </div>
                  <Badge variant="outline" size="sm" className="uppercase text-[10px]">
                    {strat.market || 'stocks'}
                  </Badge>
                </div>

                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {strat.description || 'No description provided.'}
                </p>

                {/* Rules Summary */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                  <div>
                    <span className="text-slate-500 font-semibold text-[11px]">Entry:</span>
                    <p className="text-slate-800 line-clamp-1">{strat.entry_conditions || 'Defined setup trigger'}</p>
                  </div>
                  <div>
                    <span className="text-slate-500 font-semibold text-[11px]">Target:</span>
                    <p className="text-slate-800 line-clamp-1">{strat.target_rules || `Target ${strat.expected_rr}R`}</p>
                  </div>
                </div>
              </div>

              {/* Performance Stats Footer */}
              <div className="pt-3 border-t border-slate-100 space-y-3">
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="text-[10px] text-slate-500">Trades</span>
                    <p className="font-mono font-bold text-slate-900 mt-0.5">{closedStratTrades.length}</p>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="text-[10px] text-slate-500">Win Rate</span>
                    <p className="font-mono font-bold text-emerald-600 mt-0.5">{stratWinRate.toFixed(1)}%</p>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="text-[10px] text-slate-500">Net Return</span>
                    <p className={`font-mono font-bold mt-0.5 ${stratNetPnl >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                      {formatCurrency(stratNetPnl)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                  <span>Target R:R: <strong className="text-slate-800">1:{strat.expected_rr}</strong></span>
                  <button
                    onClick={() => deleteStrategy(strat.id)}
                    className="text-slate-400 hover:text-red-600 transition-colors"
                    title="Delete strategy"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* New Strategy Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add Trading Strategy"
        description="Formalize your technical setup edge with strict entry & exit rules"
        size="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Strategy Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Opening Range Breakout"
              required
            />
            <Select
              label="Primary Market"
              value={market}
              onChange={(e) => setMarket(e.target.value as MarketType)}
            >
              <option value="stocks">Stocks</option>
              <option value="options">Options</option>
              <option value="futures">Futures</option>
              <option value="crypto">Crypto</option>
              <option value="forex">Forex</option>
            </Select>
            <Input
              label="Timeframe"
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value)}
              placeholder="5m, 15m, 1h, Daily"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Strategy Overview / Hypothesis</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900"
              placeholder="What market inefficiency does this strategy exploit?"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Entry Conditions / Trigger"
              value={entryConditions}
              onChange={(e) => setEntryConditions(e.target.value)}
              placeholder="e.g. Volume surge candle closing above previous day high"
            />
            <Input
              label="Exit Conditions"
              value={exitConditions}
              onChange={(e) => setExitConditions(e.target.value)}
              placeholder="e.g. Close below 9 EMA or 2R hit"
            />
            <Input
              label="Stop Loss Rules"
              value={stopLossRules}
              onChange={(e) => setStopLossRules(e.target.value)}
              placeholder="e.g. Below anchor candle low"
            />
            <Input
              label="Target Profit Rules"
              value={targetRules}
              onChange={(e) => setTargetRules(e.target.value)}
              placeholder="e.g. 2.0R first target, trail rest"
            />
            <Input
              label="Expected Risk/Reward (R)"
              type="number"
              step="0.1"
              value={expectedRR}
              onChange={(e) => setExpectedRR(Number(e.target.value))}
            />
            <Input
              label="Target Win Rate (%)"
              type="number"
              value={winRateTarget}
              onChange={(e) => setWinRateTarget(Number(e.target.value))}
            />
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-100">
            <Button type="submit" variant="primary" size="sm">
              Save Strategy to Library
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
