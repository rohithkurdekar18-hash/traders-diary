import React, { useState } from 'react';
import {
  ShieldAlert,
  Calculator,
  AlertTriangle,
  CheckCircle2,
  Lock,
  PieChart,
  DollarSign,
} from 'lucide-react';
import { Card, CardTitle, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { useAuthStore } from '../../store/authStore';
import { useAccountStore } from '../../store/accountStore';
import { useTradeStore } from '../../store/tradeStore';
import { calculatePositionSizing } from '../../lib/calculations/financialEngine';
import { formatCurrency, formatPercent } from '../../lib/utils';

export const RiskManagementPage: React.FC = () => {
  const { profile, updateProfile } = useAuthStore();
  const { accounts, selectedAccountId } = useAccountStore();
  const { trades } = useTradeStore();

  const selectedAccount = accounts.find((a) => a.id === selectedAccountId) || accounts[0];
  const currentBalance = selectedAccount ? selectedAccount.current_balance : 50000;

  // Position Sizing Calculator Inputs
  const [calcCapital, setCalcCapital] = useState<number>(currentBalance);
  const [calcRiskPct, setCalcRiskPct] = useState<number>(profile?.risk_per_trade_pct || 1.0);
  const [calcEntry, setCalcEntry] = useState<number>(200);
  const [calcStopLoss, setCalcStopLoss] = useState<number>(190);
  const [calcMultiplier, setCalcMultiplier] = useState<number>(1);

  // Position sizing output
  const sizingResult = calculatePositionSizing({
    accountCapital: calcCapital,
    riskPercentage: calcRiskPct,
    entryPrice: calcEntry,
    stopLossPrice: calcStopLoss,
    contractMultiplier: calcMultiplier,
  });

  // Risk limits form
  const [maxDailyLoss, setMaxDailyLoss] = useState(profile?.max_daily_loss || 500);
  const [maxWeeklyLoss, setMaxWeeklyLoss] = useState(profile?.max_weekly_loss || 1500);
  const [maxOpenPositions, setMaxOpenPositions] = useState(profile?.max_open_positions || 5);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Today's realized loss calculation
  const todayStr = new Date().toISOString().split('T')[0];
  const todayLosses = trades
    .filter((t) => (t.exit_date?.startsWith(todayStr) || t.entry_date.startsWith(todayStr)) && (t.net_pnl || 0) < 0)
    .reduce((sum, t) => sum + Math.abs(t.net_pnl || 0), 0);

  // Open trades risk
  const openTrades = trades.filter((t) => t.status === 'open');
  const totalOpenRisk = openTrades.reduce((sum, t) => sum + (t.initial_risk_amount || 0), 0);

  const handleSaveRiskLimits = async () => {
    await updateProfile({
      risk_per_trade_pct: calcRiskPct,
      max_daily_loss: maxDailyLoss,
      max_weekly_loss: maxWeeklyLoss,
      max_open_positions: maxOpenPositions,
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          Risk Management & Sizing Desk
        </h1>
        <p className="text-xs text-slate-400">
          Enforce mathematical discipline, capital protection limits, and exact unit sizing
        </p>
      </div>

      {/* Top Risk Exposure Banners */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Daily Loss Limit Gauge */}
        <Card className="p-4 border-slate-800 bg-slate-900/90 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-400">DAILY LOSS CEILING</span>
            <Badge variant={todayLosses > maxDailyLoss ? 'loss' : 'info'} size="sm">
              {todayLosses > maxDailyLoss ? 'LIMIT BREACHED' : 'SAFE'}
            </Badge>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xl font-bold font-mono text-white">
              {formatCurrency(todayLosses)} / {formatCurrency(maxDailyLoss)}
            </span>
          </div>
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all ${todayLosses > maxDailyLoss ? 'bg-loss' : 'bg-primary'}`}
              style={{ width: `${Math.min(100, (todayLosses / maxDailyLoss) * 100)}%` }}
            />
          </div>
        </Card>

        {/* Open Position Risk Exposure */}
        <Card className="p-4 border-slate-800 bg-slate-900/90 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-400">ACTIVE OPEN RISK</span>
            <Badge variant="warning" size="sm">
              {openTrades.length} Active Positions
            </Badge>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xl font-bold font-mono text-amber-400">
              {formatCurrency(totalOpenRisk)}
            </span>
            <span className="text-xs font-mono text-slate-400">
              {formatPercent((totalOpenRisk / currentBalance) * 100)} Equity
            </span>
          </div>
          <p className="text-[10px] text-slate-500">Max open positions allowed: {maxOpenPositions}</p>
        </Card>

        {/* Max Allowed Risk Per Trade */}
        <Card className="p-4 border-slate-800 bg-slate-900/90 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-400">1R ALLOWANCE / TRADE</span>
            <Badge variant="profit" size="sm">
              {calcRiskPct}% Max Risk
            </Badge>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xl font-bold font-mono text-emerald-400">
              {formatCurrency((currentBalance * calcRiskPct) / 100)}
            </span>
          </div>
          <p className="text-[10px] text-slate-500">Based on active balance of {formatCurrency(currentBalance)}</p>
        </Card>
      </div>

      {/* Main Row: Sizing Calculator & Hard Stop Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Interactive Sizing Calculator (2 cols) */}
        <Card className="lg:col-span-2 p-5 border-slate-800 bg-slate-900/90 space-y-5">
          <CardHeader className="pb-2 border-b-0 mb-1">
            <CardTitle>
              <Calculator className="h-5 w-5 text-blue-400" /> Professional Position Sizing Calculator
            </CardTitle>
            <p className="text-xs text-slate-400">
              Computes maximum allowable contract/share sizing so that stop loss hit equals exact 1R dollar risk.
            </p>
          </CardHeader>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Account Capital ($)"
              type="number"
              value={calcCapital}
              onChange={(e) => setCalcCapital(Number(e.target.value))}
            />
            <Input
              label="Risk Percentage (%)"
              type="number"
              step="0.25"
              value={calcRiskPct}
              onChange={(e) => setCalcRiskPct(Number(e.target.value))}
            />
            <Input
              label="Contract Multiplier"
              type="number"
              value={calcMultiplier}
              onChange={(e) => setCalcMultiplier(Number(e.target.value))}
              helperText="1 for stock/crypto, 100 for options"
            />
            <Input
              label="Planned Entry Price ($)"
              type="number"
              step="any"
              value={calcEntry}
              onChange={(e) => setCalcEntry(Number(e.target.value))}
            />
            <Input
              label="Planned Stop Loss ($)"
              type="number"
              step="any"
              value={calcStopLoss}
              onChange={(e) => setCalcStopLoss(Number(e.target.value))}
            />
          </div>

          {/* Calculator Output Display Box */}
          <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase">MAX RISK ($)</span>
                <p className="text-lg font-bold font-mono text-loss mt-1">
                  {formatCurrency(sizingResult.riskAmount)}
                </p>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase">RISK PER UNIT</span>
                <p className="text-lg font-bold font-mono text-slate-200 mt-1">
                  {formatCurrency(sizingResult.riskPerUnit)}
                </p>
              </div>
              <div className="bg-blue-600/10 p-2 rounded-xl border border-blue-500/30">
                <span className="text-[10px] font-bold text-blue-400 uppercase">CALCULATED UNITS</span>
                <p className="text-xl font-extrabold font-mono text-white mt-0.5">
                  {sizingResult.positionSize.toLocaleString()}
                </p>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase">TOTAL NOTIONAL</span>
                <p className="text-lg font-bold font-mono text-slate-200 mt-1">
                  {formatCurrency(sizingResult.totalInvestment)}
                </p>
              </div>
            </div>

            {sizingResult.warning && (
              <div className="p-3 rounded-xl bg-amber-950/60 border border-amber-800 text-xs text-amber-300 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
                <span>{sizingResult.warning}</span>
              </div>
            )}
          </div>
        </Card>

        {/* Hard Limits Setting Card (1 col) */}
        <Card className="p-5 border-slate-800 bg-slate-900/90 space-y-4">
          <CardHeader className="pb-2 border-b-0 mb-1">
            <CardTitle>
              <Lock className="h-4 w-4 text-emerald-400" /> Hard Risk Limits
            </CardTitle>
            <p className="text-xs text-slate-400">Account parameters enforced across trade logs</p>
          </CardHeader>

          <div className="space-y-3">
            <Input
              label="Max Daily Loss Limit ($)"
              type="number"
              value={maxDailyLoss}
              onChange={(e) => setMaxDailyLoss(Number(e.target.value))}
            />
            <Input
              label="Max Weekly Loss Limit ($)"
              type="number"
              value={maxWeeklyLoss}
              onChange={(e) => setMaxWeeklyLoss(Number(e.target.value))}
            />
            <Input
              label="Max Simultaneous Open Trades"
              type="number"
              value={maxOpenPositions}
              onChange={(e) => setMaxOpenPositions(Number(e.target.value))}
            />

            <Button
              variant="primary"
              size="sm"
              onClick={handleSaveRiskLimits}
              className="w-full text-xs font-semibold mt-2"
            >
              Update Risk Rules
            </Button>

            {savedSuccess && (
              <p className="text-xs text-emerald-400 flex items-center justify-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5" /> Rules updated successfully!
              </p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};
