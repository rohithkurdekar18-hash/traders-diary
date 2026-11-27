import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Save,
  ArrowLeft,
  DollarSign,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';
import { Card, CardTitle, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { useTradeStore } from '../../store/tradeStore';
import { useAccountStore } from '../../store/accountStore';
import { calculateTradePnl } from '../../lib/calculations/financialEngine';
import { formatCurrency, formatPercent } from '../../lib/utils';

export const AddTradePage: React.FC = () => {
  const navigate = useNavigate();
  const { addTrade } = useTradeStore();
  const { accounts, selectedAccountId } = useAccountStore();

  // Simple, essential trade fields
  const [symbol, setSymbol] = useState('');
  const [direction, setDirection] = useState<'long' | 'short'>('long');
  const [entryPrice, setEntryPrice] = useState<number | ''>('');
  const [exitPrice, setExitPrice] = useState<number | ''>('');
  const [quantity, setQuantity] = useState<number | ''>(100);
  const [entryDate, setEntryDate] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');
  const [lessonsLearned, setLessonsLearned] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Live calculation of money made or lost
  const livePnl = useMemo(() => {
    if (!entryPrice || !quantity) return null;

    return calculateTradePnl({
      direction,
      market: 'stocks',
      entryPrice: Number(entryPrice),
      exitPrice: exitPrice !== '' ? Number(exitPrice) : undefined,
      quantity: Number(quantity),
      contractMultiplier: 1,
      brokerageFee: 0,
      otherCharges: 0,
    });
  }, [direction, entryPrice, exitPrice, quantity]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symbol || !entryPrice || !quantity) {
      setError('Please provide Symbol, Buy Price, and Quantity.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await addTrade({
        account_id: selectedAccountId || accounts[0]?.id || 'acc_ibkr_01',
        symbol: symbol.toUpperCase().trim(),
        market: 'stocks',
        trading_style: 'intraday',
        direction,
        entry_date: new Date(entryDate).toISOString(),
        exit_date: exitPrice !== '' ? new Date().toISOString() : undefined,
        entry_price: Number(entryPrice),
        exit_price: exitPrice !== '' ? Number(exitPrice) : undefined,
        quantity: Number(quantity),
        contract_multiplier: 1,
        brokerage_fee: 0,
        other_charges: 0,
        notes,
        lessons_learned: lessonsLearned,
        is_rule_followed: true,
      });

      navigate('/journal');
    } catch (err: any) {
      setError(err?.message || 'Failed to save trade');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate(-1)}
          className="bg-white border-slate-300 text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Log a Trade
          </h1>
          <p className="text-xs text-slate-600">
            Record what you bought or sold in less than a minute
          </p>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
          {error}
        </div>
      )}

      {/* Clean Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        <Card className="p-6 bg-white/95 border border-slate-200/90 shadow-sm space-y-5">
          {/* Action: Buy vs Short */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 block">Trade Type</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDirection('long')}
                className={`py-2.5 rounded-xl text-xs font-bold transition-all border ${
                  direction === 'long'
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-500/20'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                BUY (LONG ▲)
              </button>
              <button
                type="button"
                onClick={() => setDirection('short')}
                className={`py-2.5 rounded-xl text-xs font-bold transition-all border ${
                  direction === 'short'
                    ? 'bg-red-600 text-white border-red-600 shadow-md shadow-red-500/20'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                SELL / SHORT (▼)
              </button>
            </div>
          </div>

          {/* Symbol & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Stock or Coin Symbol"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value.toUpperCase())}
              placeholder="e.g. AAPL, NVDA, BTC"
              required
            />
            <Input
              label="Trade Date"
              type="date"
              value={entryDate}
              onChange={(e) => setEntryDate(e.target.value)}
              required
            />
          </div>

          {/* Prices & Quantity */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Buy Price ($)"
              type="number"
              step="any"
              value={entryPrice}
              onChange={(e) => setEntryPrice(e.target.value === '' ? '' : Number(e.target.value))}
              placeholder="100.00"
              required
            />

            <Input
              label="Sell Price ($) — Optional"
              type="number"
              step="any"
              value={exitPrice}
              onChange={(e) => setExitPrice(e.target.value === '' ? '' : Number(e.target.value))}
              placeholder="Leave blank if holding"
            />

            <Input
              label="Quantity / Shares"
              type="number"
              step="any"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value === '' ? '' : Number(e.target.value))}
              required
            />
          </div>

          {/* Live Outcome Box */}
          {livePnl && (
            <div
              className={`p-4 rounded-xl border flex items-center justify-between transition-all ${
                exitPrice !== ''
                  ? livePnl.netPnl >= 0
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                    : 'bg-red-50 border-red-200 text-red-950'
                  : 'bg-blue-50 border-blue-200 text-blue-950'
              }`}
            >
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider block opacity-75">
                  {exitPrice !== '' ? 'Calculated Profit / Loss' : 'Total Position Value'}
                </span>
                <span className="text-xl font-extrabold font-mono mt-0.5 block">
                  {exitPrice !== ''
                    ? `${formatCurrency(livePnl.netPnl)} (${formatPercent(livePnl.pnlPercentage)})`
                    : formatCurrency(livePnl.entryNotional)}
                </span>
              </div>
              <Badge
                variant={exitPrice !== '' ? (livePnl.netPnl >= 0 ? 'profit' : 'loss') : 'info'}
                size="md"
              >
                {exitPrice !== '' ? (livePnl.netPnl >= 0 ? 'PROFIT' : 'LOSS') : 'ACTIVE'}
              </Badge>
            </div>
          )}

          {/* Simple Notes */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 block">
              Why did you take this trade? (Notes)
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Bought after bouncing off $135 support level with high volume..."
              className="w-full rounded-xl border border-slate-300 bg-white p-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none shadow-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 block">
              Lesson / What did you learn?
            </label>
            <input
              type="text"
              value={lessonsLearned}
              onChange={(e) => setLessonsLearned(e.target.value)}
              placeholder="e.g. Taking profits on target pays off"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none shadow-sm"
            />
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            variant="primary"
            isLoading={isSubmitting}
            className="w-full py-2.5 text-xs font-bold bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white shadow-md shadow-orange-500/20"
          >
            <Save className="h-4 w-4 mr-1.5" /> Save Trade to Journal
          </Button>
        </Card>
      </form>
    </div>
  );
};
