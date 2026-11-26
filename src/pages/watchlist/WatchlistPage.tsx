import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Eye,
  Plus,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Target,
  Trash2,
} from 'lucide-react';
import { Card, CardTitle, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { useWatchlistStore } from '../../store/watchlistStore';
import { MarketType } from '../../types/calculations.types';
import { formatCurrency } from '../../lib/utils';

export const WatchlistPage: React.FC = () => {
  const navigate = useNavigate();
  const { items, addItem, deleteItem } = useWatchlistStore();
  const [isModalOpen, setIsModalOpen] = useState(false);

  // New Watchlist Form States
  const [instrument, setInstrument] = useState('');
  const [name, setName] = useState('Tech Focus');
  const [market, setMarket] = useState<MarketType>('stocks');
  const [exchange, setExchange] = useState('NASDAQ');
  const [currentPrice, setCurrentPrice] = useState<number | ''>('');
  const [plannedEntry, setPlannedEntry] = useState<number | ''>('');
  const [stopLoss, setStopLoss] = useState<number | ''>('');
  const [targetPrice, setTargetPrice] = useState<number | ''>('');
  const [marketBias, setMarketBias] = useState<'strong_bullish' | 'bullish' | 'neutral' | 'bearish' | 'strong_bearish'>('bullish');
  const [notes, setNotes] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!instrument) return;

    addItem({
      name,
      instrument: instrument.toUpperCase(),
      market,
      exchange,
      current_price: currentPrice ? Number(currentPrice) : undefined,
      planned_entry: plannedEntry ? Number(plannedEntry) : undefined,
      stop_loss: stopLoss ? Number(stopLoss) : undefined,
      target_price: targetPrice ? Number(targetPrice) : undefined,
      market_bias: marketBias,
      notes,
    });

    setIsModalOpen(false);
    setInstrument('');
    setNotes('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            Watchlist & Key Levels
          </h1>
          <p className="text-xs text-slate-400">
            Pre-market preparation, planned trigger entries, and key support/resistance zones
          </p>
        </div>

        <Button variant="primary" size="sm" onClick={() => setIsModalOpen(true)} className="text-xs font-semibold">
          <Plus className="h-3.5 w-3.5 mr-1" /> Add Instrument Setup
        </Button>
      </div>

      {/* Watchlist Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item) => {
          // Planned Risk/Reward calculation
          let plannedRR = 0;
          if (item.planned_entry && item.stop_loss && item.target_price) {
            const risk = Math.abs(item.planned_entry - item.stop_loss);
            const reward = Math.abs(item.target_price - item.planned_entry);
            if (risk > 0) plannedRR = Number((reward / risk).toFixed(2));
          }

          return (
            <Card key={item.id} className="p-5 border-slate-800 bg-slate-900/90 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                      {item.instrument}
                    </h3>
                    <p className="text-[11px] text-slate-400">{item.exchange} • {item.market.toUpperCase()}</p>
                  </div>
                  <Badge
                    variant={item.market_bias?.includes('bullish') ? 'profit' : item.market_bias?.includes('bearish') ? 'loss' : 'info'}
                    size="sm"
                    className="uppercase text-[10px]"
                  >
                    {item.market_bias?.replace('_', ' ') || 'NEUTRAL'}
                  </Badge>
                </div>

                {/* Levels Box */}
                <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Current Price:</span>
                    <span className="font-mono font-bold text-white">
                      {item.current_price ? `$${item.current_price.toFixed(2)}` : 'Manual tracking'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Planned Trigger Entry:</span>
                    <span className="font-mono font-semibold text-blue-400">
                      {item.planned_entry ? `$${item.planned_entry.toFixed(2)}` : 'At market'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Stop Loss / Invalidation:</span>
                    <span className="font-mono font-semibold text-loss">
                      {item.stop_loss ? `$${item.stop_loss.toFixed(2)}` : 'Undefined'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Profit Target:</span>
                    <span className="font-mono font-semibold text-profit">
                      {item.target_price ? `$${item.target_price.toFixed(2)}` : 'Undefined'}
                    </span>
                  </div>
                  {plannedRR > 0 && (
                    <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between font-bold text-slate-200">
                      <span>Planned R:R:</span>
                      <span className="font-mono text-emerald-400">1 : {plannedRR}</span>
                    </div>
                  )}
                </div>

                {item.notes && (
                  <p className="text-xs text-slate-400 italic line-clamp-2">
                    "{item.notes}"
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                <button
                  onClick={() => deleteItem(item.id)}
                  className="text-slate-500 hover:text-loss transition-colors p-1"
                  title="Remove from watchlist"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>

                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => navigate('/add-trade')}
                  className="text-xs font-semibold"
                >
                  Execute Setup <ArrowRight className="h-3.5 w-3.5 ml-1" />
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Add Instrument Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add to Watchlist"
        description="Plan your key levels and trigger price before placing live capital"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Instrument / Symbol"
              value={instrument}
              onChange={(e) => setInstrument(e.target.value.toUpperCase())}
              placeholder="e.g. TSLA, ETH/USDT"
              required
            />
            <Select
              label="Asset Market"
              value={market}
              onChange={(e) => setMarket(e.target.value as MarketType)}
            >
              <option value="stocks">Stocks</option>
              <option value="options">Options</option>
              <option value="futures">Futures</option>
              <option value="crypto">Crypto</option>
              <option value="forex">Forex</option>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Exchange"
              value={exchange}
              onChange={(e) => setExchange(e.target.value)}
              placeholder="NASDAQ, NYSE, Binance"
            />
            <Select
              label="Market Bias"
              value={marketBias}
              onChange={(e) => setMarketBias(e.target.value as any)}
            >
              <option value="strong_bullish">Strong Bullish</option>
              <option value="bullish">Bullish</option>
              <option value="neutral">Neutral</option>
              <option value="bearish">Bearish</option>
              <option value="strong_bearish">Strong Bearish</option>
            </Select>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Input
              label="Current Price"
              type="number"
              step="any"
              value={currentPrice}
              onChange={(e) => setCurrentPrice(Number(e.target.value))}
            />
            <Input
              label="Trigger Entry"
              type="number"
              step="any"
              value={plannedEntry}
              onChange={(e) => setPlannedEntry(Number(e.target.value))}
            />
            <Input
              label="Stop Loss"
              type="number"
              step="any"
              value={stopLoss}
              onChange={(e) => setStopLoss(Number(e.target.value))}
            />
            <Input
              label="Target Price"
              type="number"
              step="any"
              value={targetPrice}
              onChange={(e) => setTargetPrice(Number(e.target.value))}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Technical Context & Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Describe technical pattern, support/resistance, RSI divergence, etc."
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-xs text-slate-100"
            />
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-800">
            <Button type="submit" variant="primary" size="sm">
              Add to Watchlist
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
