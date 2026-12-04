import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  ArrowRight,
  Trash2,
  Eye,
} from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { EmptyState } from '../../components/ui/EmptyState';
import { useWatchlistStore } from '../../store/watchlistStore';
import { MarketType } from '../../types/calculations.types';
import {
  formatPrice,
  getCurrencySymbol,
  getMarketCurrency,
  getMarketLabel,
  isIndianMarket,
} from '../../lib/utils';

type WatchlistCategoryFilter = 'all' | 'indian' | 'forex' | 'crypto' | 'stocks' | 'commodities';

const PRESET_INSTRUMENTS: Record<
  Exclude<WatchlistCategoryFilter, 'all'>,
  Array<{ label: string; market: MarketType; exchange: string }>
> = {
  indian: [
    { label: 'NIFTY 50', market: 'indian_options', exchange: 'NSE NFO' },
    { label: 'BANKNIFTY', market: 'indian_options', exchange: 'NSE NFO' },
    { label: 'RELIANCE', market: 'indian_stocks', exchange: 'NSE' },
    { label: 'TCS', market: 'indian_stocks', exchange: 'NSE' },
    { label: 'HDFCBANK', market: 'indian_stocks', exchange: 'NSE' },
    { label: 'INFY', market: 'indian_stocks', exchange: 'NSE' },
    { label: 'TATAMOTORS', market: 'indian_stocks', exchange: 'NSE' },
  ],
  forex: [
    { label: 'EUR/USD', market: 'forex', exchange: 'FX' },
    { label: 'GBP/USD', market: 'forex', exchange: 'FX' },
    { label: 'USD/JPY', market: 'forex', exchange: 'FX' },
    { label: 'AUD/USD', market: 'forex', exchange: 'FX' },
    { label: 'USD/CAD', market: 'forex', exchange: 'FX' },
    { label: 'GBP/JPY', market: 'forex', exchange: 'FX' },
  ],
  crypto: [
    { label: 'BTC/USDT', market: 'crypto', exchange: 'Binance' },
    { label: 'ETH/USDT', market: 'crypto', exchange: 'Binance' },
    { label: 'SOL/USDT', market: 'crypto', exchange: 'Binance' },
    { label: 'XRP/USDT', market: 'crypto', exchange: 'Bybit' },
    { label: 'BNB/USDT', market: 'crypto', exchange: 'Binance' },
  ],
  stocks: [
    { label: 'NVDA', market: 'stocks', exchange: 'NASDAQ' },
    { label: 'AAPL', market: 'stocks', exchange: 'NASDAQ' },
    { label: 'TSLA', market: 'stocks', exchange: 'NASDAQ' },
    { label: 'MSFT', market: 'stocks', exchange: 'NASDAQ' },
    { label: 'SPY', market: 'options', exchange: 'CBOE' },
  ],
  commodities: [
    { label: 'XAU/USD (GOLD)', market: 'commodities', exchange: 'COMEX' },
    { label: 'XAG/USD (SILVER)', market: 'commodities', exchange: 'COMEX' },
    { label: 'USOIL (CRUDE)', market: 'commodities', exchange: 'NYMEX' },
    { label: 'CRUDEOIL (MCX)', market: 'indian_commodities', exchange: 'MCX' },
    { label: 'GOLD (MCX)', market: 'indian_commodities', exchange: 'MCX' },
    { label: 'NATURALGAS (MCX)', market: 'indian_commodities', exchange: 'MCX' },
  ],
};

export const WatchlistPage: React.FC = () => {
  const navigate = useNavigate();
  const { items, addItem, deleteItem } = useWatchlistStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [categoryTab, setCategoryTab] = useState<WatchlistCategoryFilter>('all');

  // New Watchlist Form States
  const [instrument, setInstrument] = useState('');
  const [name, setName] = useState('My Watchlist');
  const [market, setMarket] = useState<MarketType>('indian_stocks');
  const [exchange, setExchange] = useState('NSE');
  const [currentPrice, setCurrentPrice] = useState<number | ''>('');
  const [plannedEntry, setPlannedEntry] = useState<number | ''>('');
  const [stopLoss, setStopLoss] = useState<number | ''>('');
  const [targetPrice, setTargetPrice] = useState<number | ''>('');
  const [marketBias, setMarketBias] = useState<'strong_bullish' | 'bullish' | 'neutral' | 'bearish' | 'strong_bearish'>('bullish');
  const [notes, setNotes] = useState('');

  const modalCurrency = getMarketCurrency(market);
  const modalCurrencySym = getCurrencySymbol(modalCurrency);

  const handleMarketSelect = (newMarket: MarketType) => {
    setMarket(newMarket);
    if (newMarket === 'indian_stocks') setExchange('NSE');
    else if (newMarket === 'indian_options' || newMarket === 'indian_futures') setExchange('NSE NFO');
    else if (newMarket === 'indian_commodities') setExchange('MCX');
    else if (newMarket === 'crypto') setExchange('Binance');
    else if (newMarket === 'forex') setExchange('FX');
    else if (newMarket === 'commodities') setExchange('COMEX');
    else setExchange('NASDAQ');
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!instrument.trim()) return;

    addItem({
      name,
      instrument: instrument.toUpperCase().trim(),
      market,
      exchange,
      currency: modalCurrency,
      current_price: currentPrice !== '' ? Number(currentPrice) : undefined,
      planned_entry: plannedEntry !== '' ? Number(plannedEntry) : undefined,
      stop_loss: stopLoss !== '' ? Number(stopLoss) : undefined,
      target_price: targetPrice !== '' ? Number(targetPrice) : undefined,
      market_bias: marketBias,
      notes,
    });

    setIsModalOpen(false);
    setInstrument('');
    setCurrentPrice('');
    setPlannedEntry('');
    setStopLoss('');
    setTargetPrice('');
    setNotes('');
  };

  const filteredItems = items.filter((item) => {
    if (categoryTab === 'all') return true;
    if (categoryTab === 'indian') return isIndianMarket(item.market);
    if (categoryTab === 'forex') return item.market === 'forex';
    if (categoryTab === 'crypto') return item.market === 'crypto';
    if (categoryTab === 'commodities') return item.market === 'commodities' || item.market === 'indian_commodities';
    if (categoryTab === 'stocks') return item.market === 'stocks' || item.market === 'options' || item.market === 'futures' || item.market === 'investing';
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
            Watchlist & Key Levels
          </h1>
          <p className="text-xs text-slate-600">
            Track Forex Pairs ($), Cryptos ($), Indian Stocks/F&O (₹), Global Stocks ($), and Commodities
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => setIsModalOpen(true)}
          className="text-xs font-bold bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white shadow-sm"
        >
          <Plus className="h-3.5 w-3.5 mr-1" /> Add to Watchlist
        </Button>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-2 rounded-2xl bg-white/90 border border-slate-200 shadow-sm">
        {[
          { id: 'all', label: `All (${items.length})` },
          { id: 'indian', label: '🇮🇳 Indian Market (₹)' },
          { id: 'forex', label: '💱 Forex Pairs ($)' },
          { id: 'crypto', label: '🪙 Crypto ($)' },
          { id: 'stocks', label: '📈 Global Stocks ($)' },
          { id: 'commodities', label: '🛢️ Commodities' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setCategoryTab(tab.id as WatchlistCategoryFilter)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              categoryTab === tab.id
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Watchlist Cards Grid */}
      {filteredItems.length === 0 ? (
        <Card className="p-8">
          <EmptyState
            icon={Eye}
            title="No instruments in this watchlist category"
            description="Add pairs, cryptos, Indian stocks, US stocks, or commodities to plan your entry and stop loss levels."
            actionLabel="Add Instrument"
            onAction={() => setIsModalOpen(true)}
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => {
            const itemCurrency = item.currency || getMarketCurrency(item.market);
            let plannedRR = 0;
            if (item.planned_entry && item.stop_loss && item.target_price) {
              const risk = Math.abs(item.planned_entry - item.stop_loss);
              const reward = Math.abs(item.target_price - item.planned_entry);
              if (risk > 0) plannedRR = Number((reward / risk).toFixed(2));
            }

            return (
              <Card key={item.id} className="p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
                          {item.instrument}
                        </h3>
                        <Badge variant={itemCurrency === 'INR' ? 'warning' : 'info'} size="sm" className="text-[10px] font-mono">
                          {itemCurrency}
                        </Badge>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        {item.exchange || '—'} • {getMarketLabel(item.market)}
                      </p>
                    </div>
                    <Badge
                      variant={
                        item.market_bias?.includes('bullish')
                          ? 'profit'
                          : item.market_bias?.includes('bearish')
                          ? 'loss'
                          : 'info'
                      }
                      size="sm"
                      className="uppercase text-[10px]"
                    >
                      {item.market_bias?.replace('_', ' ') || 'NEUTRAL'}
                    </Badge>
                  </div>

                  {/* Levels Box */}
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Current Price:</span>
                      <span className="font-mono font-bold text-slate-900">
                        {item.current_price !== undefined ? formatPrice(item.current_price, itemCurrency) : 'Manual tracking'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Planned Trigger Entry:</span>
                      <span className="font-mono font-semibold text-blue-600">
                        {item.planned_entry !== undefined ? formatPrice(item.planned_entry, itemCurrency) : 'At market'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Stop Loss / Invalidation:</span>
                      <span className="font-mono font-semibold text-red-600">
                        {item.stop_loss !== undefined ? formatPrice(item.stop_loss, itemCurrency) : 'Undefined'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Profit Target:</span>
                      <span className="font-mono font-semibold text-emerald-600">
                        {item.target_price !== undefined ? formatPrice(item.target_price, itemCurrency) : 'Undefined'}
                      </span>
                    </div>
                    {plannedRR > 0 && (
                      <div className="pt-2 border-t border-slate-200 flex items-center justify-between font-bold text-slate-800">
                        <span>Planned R:R:</span>
                        <span className="font-mono text-emerald-600">1 : {plannedRR}</span>
                      </div>
                    )}
                  </div>

                  {item.notes && (
                    <p className="text-xs text-slate-600 italic line-clamp-2">
                      "{item.notes}"
                    </p>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <button
                    onClick={() => deleteItem(item.id)}
                    className="text-slate-400 hover:text-red-600 transition-colors p-1"
                    title="Remove from watchlist"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>

                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => navigate('/add-trade', { state: { watchlistItem: item } })}
                    className="text-xs font-semibold"
                  >
                    Execute Setup <ArrowRight className="h-3.5 w-3.5 ml-1" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add Instrument Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add Pair, Crypto, Stock or Commodity to Watchlist"
        description={`Prices use ${modalCurrency} (${modalCurrencySym}) based on selected market`}
        size="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          {/* Quick Pick Presets */}
          <div className="p-3.5 rounded-xl bg-sky-50/70 border border-blue-100 space-y-2.5">
            <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">
              Quick Pick Popular Instruments
            </span>
            <div className="space-y-2">
              {Object.entries(PRESET_INSTRUMENTS).map(([groupKey, list]) => (
                <div key={groupKey} className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-bold text-slate-500 uppercase w-24 shrink-0">
                    {groupKey}:
                  </span>
                  {list.map((p) => (
                    <button
                      key={`${groupKey}-${p.label}`}
                      type="button"
                      onClick={() => {
                        setInstrument(p.label);
                        setMarket(p.market);
                        setExchange(p.exchange);
                        setName(groupKey.toUpperCase());
                      }}
                      className={`px-2 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                        instrument === p.label
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-blue-400'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Instrument / Pair / Symbol"
              value={instrument}
              onChange={(e) => setInstrument(e.target.value.toUpperCase())}
              placeholder="e.g. RELIANCE, EUR/USD, BTC/USDT, GOLD"
              required
            />
            <Select
              label="Market Category"
              value={market}
              onChange={(e) => handleMarketSelect(e.target.value as MarketType)}
            >
              <optgroup label="Indian Market (INR ₹)">
                <option value="indian_stocks">Indian Stocks (NSE/BSE)</option>
                <option value="indian_options">Indian Options (F&O)</option>
                <option value="indian_futures">Indian Futures (NFO)</option>
                <option value="indian_commodities">MCX Commodities</option>
              </optgroup>
              <optgroup label="Crypto & Forex (USD $)">
                <option value="forex">Forex Currency Pairs</option>
                <option value="crypto">Cryptocurrency</option>
              </optgroup>
              <optgroup label="Global Markets (USD $)">
                <option value="stocks">US / Global Stocks</option>
                <option value="options">Global Options</option>
                <option value="futures">Global Futures</option>
                <option value="commodities">Global Commodities (Gold / Oil)</option>
              </optgroup>
            </Select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Exchange"
              value={exchange}
              onChange={(e) => setExchange(e.target.value)}
              placeholder="NSE, MCX, FX, Binance, NASDAQ"
            />
            <Input
              label="Watchlist Group Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Nifty Intraday, FX Majors"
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
              label={`Current Price (${modalCurrencySym})`}
              type="number"
              step="any"
              value={currentPrice}
              onChange={(e) => setCurrentPrice(e.target.value === '' ? '' : Number(e.target.value))}
            />
            <Input
              label={`Trigger Entry (${modalCurrencySym})`}
              type="number"
              step="any"
              value={plannedEntry}
              onChange={(e) => setPlannedEntry(e.target.value === '' ? '' : Number(e.target.value))}
            />
            <Input
              label={`Stop Loss (${modalCurrencySym})`}
              type="number"
              step="any"
              value={stopLoss}
              onChange={(e) => setStopLoss(e.target.value === '' ? '' : Number(e.target.value))}
            />
            <Input
              label={`Target Price (${modalCurrencySym})`}
              type="number"
              step="any"
              value={targetPrice}
              onChange={(e) => setTargetPrice(e.target.value === '' ? '' : Number(e.target.value))}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Technical Context & Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Describe technical pattern, support/resistance, RSI divergence, etc."
              className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900"
            />
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <span className="text-xs font-semibold text-slate-500">
              Currency: <strong className="text-slate-900">{modalCurrency} ({modalCurrencySym})</strong>
            </span>
            <Button type="submit" variant="primary" size="sm">
              Add to Watchlist
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
