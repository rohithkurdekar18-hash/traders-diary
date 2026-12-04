import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Save,
  Calculator,
  ArrowLeft,
  AlertTriangle,
  Info,
  Eye,
  BookmarkPlus,
  CheckCircle2,
  Coins,
  Globe,
  IndianRupee,
  ArrowRightLeft,
} from 'lucide-react';
import { Card, CardTitle, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { useTradeStore } from '../../store/tradeStore';
import { useAccountStore } from '../../store/accountStore';
import { useAuthStore } from '../../store/authStore';
import { useWatchlistStore } from '../../store/watchlistStore';
import { MarketType, TradingStyle, TradeDirection, MarketCondition } from '../../types/calculations.types';
import { WatchlistItem } from '../../types/database.types';
import { calculateTradePnl } from '../../lib/calculations/financialEngine';
import {
  formatCurrency,
  formatPercent,
  getCurrencySymbol,
  getMarketCurrency,
  isIndianMarket,
} from '../../lib/utils';

type MarketGroup = 'indian' | 'crypto' | 'forex' | 'global';

function getMarketGroup(market: MarketType): MarketGroup {
  if (isIndianMarket(market)) return 'indian';
  if (market === 'crypto') return 'crypto';
  if (market === 'forex') return 'forex';
  return 'global';
}

export const AddTradePage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { addTrade, strategies } = useTradeStore();
  const { accounts, selectedAccountId } = useAccountStore();
  const { profile } = useAuthStore();
  const { items: watchlistItems, addItem: addWatchlistItem } = useWatchlistStore();

  const prefillItem = (location.state as { watchlistItem?: WatchlistItem } | null)?.watchlistItem;

  // Market Segment & Core Form Fields
  const initialMarket: MarketType = prefillItem?.market || 'indian_stocks';
  const [marketGroup, setMarketGroup] = useState<MarketGroup>(getMarketGroup(initialMarket));
  const [market, setMarket] = useState<MarketType>(initialMarket);

  const [accountId, setAccountId] = useState(selectedAccountId || (accounts[0]?.id || ''));
  const [symbol, setSymbol] = useState(prefillItem?.instrument || '');
  const [exchange, setExchange] = useState(
    prefillItem?.exchange || (isIndianMarket(initialMarket) ? 'NSE' : initialMarket === 'crypto' ? 'Binance' : initialMarket === 'forex' ? 'FX' : 'NASDAQ')
  );
  const [tradingStyle, setTradingStyle] = useState<TradingStyle>('intraday');
  const [direction, setDirection] = useState<TradeDirection>('long');
  const [strategyId, setStrategyId] = useState<string>('');
  const [setup, setSetup] = useState('');
  const [marketCondition, setMarketCondition] = useState<MarketCondition>('trending_up');

  // Execution & Sizing
  const [entryDate, setEntryDate] = useState(new Date().toISOString().slice(0, 16));
  const [exitDate, setExitDate] = useState('');
  const [entryPrice, setEntryPrice] = useState<number | ''>(
    prefillItem?.planned_entry ?? prefillItem?.current_price ?? ''
  );
  const [exitPrice, setExitPrice] = useState<number | ''>('');
  const [quantity, setQuantity] = useState<number | ''>(100);
  const [contractMultiplier, setContractMultiplier] = useState<number>(
    initialMarket === 'options' || initialMarket === 'indian_options' ? 100 : initialMarket === 'futures' || initialMarket === 'indian_futures' ? 50 : 1
  );

  // Risk parameters
  const [stopLoss, setStopLoss] = useState<number | ''>(prefillItem?.stop_loss ?? '');
  const [targetPrice, setTargetPrice] = useState<number | ''>(prefillItem?.target_price ?? '');
  const [brokerageFee, setBrokerageFee] = useState<number>(isIndianMarket(initialMarket) ? 20 : 2.5);
  const [otherCharges, setOtherCharges] = useState<number>(isIndianMarket(initialMarket) ? 10 : 0.5);

  // Notes & Psychology
  const [notes, setNotes] = useState(prefillItem?.notes || '');
  const [mistakes] = useState<string[]>([]);
  const [lessonsLearned, setLessonsLearned] = useState('');
  const [rating] = useState(5);
  const [isRuleFollowed, setIsRuleFollowed] = useState(true);

  // Save to watchlist toggle & feedback
  const [alsoAddToWatchlist, setAlsoAddToWatchlist] = useState(false);
  const [watchlistAddedMsg, setWatchlistAddedMsg] = useState<string | null>(null);

  // Market-Specific State Payloads
  const [optionType, setOptionType] = useState<'call' | 'put'>('call');
  const [optionStrike, setOptionStrike] = useState<number | ''>('');
  const [optionExpiry, setOptionExpiry] = useState('');
  const [delta, setDelta] = useState<number | ''>(0.5);
  const [futuresMargin, setFuturesMargin] = useState<number | ''>('');
  const [forexLeverage, setForexLeverage] = useState<number>(30);
  const [forexPipSize, setForexPipSize] = useState<number>(0.0001);
  const [forexLotSize, setForexLotSize] = useState<number>(1.0);
  const [cryptoFundingFee, setCryptoFundingFee] = useState<number>(0);
  const [cryptoNetworkFee, setCryptoNetworkFee] = useState<number>(0);

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Automatically determine currency: INR for Indian market, USD for Crypto/Forex/Global
  const activeCurrency = getMarketCurrency(market);
  const currencySym = getCurrencySymbol(activeCurrency);
  const isIndian = isIndianMarket(market);

  useEffect(() => {
    if (prefillItem) {
      setMarketGroup(getMarketGroup(prefillItem.market));
      setMarket(prefillItem.market);
      setSymbol(prefillItem.instrument);
      if (prefillItem.exchange) setExchange(prefillItem.exchange);
      if (prefillItem.planned_entry || prefillItem.current_price) {
        setEntryPrice(prefillItem.planned_entry ?? prefillItem.current_price ?? '');
      }
      if (prefillItem.stop_loss) setStopLoss(prefillItem.stop_loss);
      if (prefillItem.target_price) setTargetPrice(prefillItem.target_price);
      if (prefillItem.notes) setNotes(prefillItem.notes);
    }
  }, [prefillItem]);

  // Switch top-level market group cleanly
  const handleGroupSwitch = (group: MarketGroup) => {
    setMarketGroup(group);
    if (group === 'indian') {
      handleMarketChange('indian_stocks');
    } else if (group === 'crypto') {
      handleMarketChange('crypto');
    } else if (group === 'forex') {
      handleMarketChange('forex');
    } else {
      handleMarketChange('stocks');
    }
  };

  // Adjust defaults when market sub-type changes
  const handleMarketChange = (newMarket: MarketType) => {
    setMarket(newMarket);
    if (newMarket === 'indian_stocks') {
      setExchange('NSE');
      setContractMultiplier(1);
      setBrokerageFee(20);
      setOtherCharges(10);
    } else if (newMarket === 'indian_options') {
      setExchange('NSE NFO');
      setContractMultiplier(1);
      setBrokerageFee(40);
      setOtherCharges(15);
    } else if (newMarket === 'indian_futures') {
      setExchange('NSE NFO');
      setContractMultiplier(50);
      setBrokerageFee(40);
      setOtherCharges(20);
    } else if (newMarket === 'indian_commodities') {
      setExchange('MCX');
      setContractMultiplier(1);
      setBrokerageFee(40);
      setOtherCharges(20);
    } else if (newMarket === 'crypto') {
      setExchange('Binance');
      setContractMultiplier(1);
      setBrokerageFee(2);
      setOtherCharges(0);
    } else if (newMarket === 'forex') {
      setExchange('FX');
      setContractMultiplier(1);
      setBrokerageFee(0);
      setOtherCharges(0);
    } else if (newMarket === 'options') {
      setExchange('CBOE');
      setContractMultiplier(100);
      setBrokerageFee(5);
      setOtherCharges(1);
    } else if (newMarket === 'futures') {
      setExchange('CME');
      setContractMultiplier(50);
      setBrokerageFee(4);
      setOtherCharges(1);
    } else if (newMarket === 'commodities') {
      setExchange('COMEX');
      setContractMultiplier(1);
      setBrokerageFee(3);
      setOtherCharges(1);
    } else {
      setExchange('NASDAQ');
      setContractMultiplier(1);
      setBrokerageFee(2.5);
      setOtherCharges(0.5);
    }
  };

  // Load a saved watchlist item into the form
  const handleSelectWatchlistItem = (itemId: string) => {
    const item = watchlistItems.find((w) => w.id === itemId);
    if (!item) return;
    setMarketGroup(getMarketGroup(item.market));
    handleMarketChange(item.market);
    setSymbol(item.instrument);
    if (item.exchange) setExchange(item.exchange);
    if (item.planned_entry || item.current_price) {
      setEntryPrice(item.planned_entry ?? item.current_price ?? '');
    }
    if (item.stop_loss) setStopLoss(item.stop_loss);
    if (item.target_price) setTargetPrice(item.target_price);
    if (item.notes) setNotes(item.notes);
  };

  // Quick save current symbol to watchlist immediately
  const handleQuickSaveToWatchlist = () => {
    if (!symbol.trim()) {
      setError('Enter a Symbol / Pair before saving to Watchlist.');
      return;
    }
    addWatchlistItem({
      name:
        marketGroup === 'indian'
          ? 'Indian Market'
          : marketGroup === 'crypto'
          ? 'Crypto Majors'
          : marketGroup === 'forex'
          ? 'Forex Pairs'
          : market === 'commodities'
          ? 'Commodities'
          : 'Global Stocks',
      instrument: symbol.toUpperCase().trim(),
      market,
      exchange,
      currency: activeCurrency,
      current_price: entryPrice !== '' ? Number(entryPrice) : undefined,
      planned_entry: entryPrice !== '' ? Number(entryPrice) : undefined,
      stop_loss: stopLoss !== '' ? Number(stopLoss) : undefined,
      target_price: targetPrice !== '' ? Number(targetPrice) : undefined,
      market_bias: direction === 'long' ? 'bullish' : 'bearish',
      notes: notes || `Added from Log Trade (${activeCurrency})`,
    });
    setWatchlistAddedMsg(`${symbol.toUpperCase()} added to Watchlist!`);
    setTimeout(() => setWatchlistAddedMsg(null), 3000);
  };

  // Live Financial Calculation Preview
  const previewCalculation = useMemo(() => {
    if (!entryPrice || !quantity) return null;

    return calculateTradePnl({
      direction,
      market,
      entryPrice: Number(entryPrice),
      exitPrice: exitPrice !== '' ? Number(exitPrice) : undefined,
      quantity: Number(quantity),
      contractMultiplier,
      stopLoss: stopLoss !== '' ? Number(stopLoss) : undefined,
      targetPrice: targetPrice !== '' ? Number(targetPrice) : undefined,
      brokerageFee: Number(brokerageFee) || 0,
      otherCharges:
        (Number(otherCharges) || 0) +
        (market === 'crypto' ? (Number(cryptoFundingFee) || 0) + (Number(cryptoNetworkFee) || 0) : 0),
    });
  }, [
    direction,
    market,
    entryPrice,
    exitPrice,
    quantity,
    contractMultiplier,
    stopLoss,
    targetPrice,
    brokerageFee,
    otherCharges,
    cryptoFundingFee,
    cryptoNetworkFee,
  ]);

  // Risk limit warning check
  const activeAccount = accounts.find((a) => a.id === accountId);
  const riskAmount = previewCalculation ? previewCalculation.initialRiskAmount : 0;
  const maxAllowedRisk =
    activeAccount && profile
      ? (activeAccount.current_balance * (profile.risk_per_trade_pct || 1)) / 100
      : 500;
  const isRiskBreached = riskAmount > maxAllowedRisk && riskAmount > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symbol || !entryPrice || !quantity) {
      setError('Please provide Symbol / Pair, Entry Price, and Quantity');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const totalOtherCharges =
        (Number(otherCharges) || 0) +
        (market === 'crypto' ? (Number(cryptoFundingFee) || 0) + (Number(cryptoNetworkFee) || 0) : 0);

      await addTrade({
        account_id: accountId || accounts[0]?.id,
        symbol: symbol.toUpperCase().trim(),
        market,
        exchange,
        trading_style: tradingStyle,
        direction,
        strategy_id: strategyId || undefined,
        setup,
        market_condition: marketCondition,
        entry_date: new Date(entryDate).toISOString(),
        exit_date: exitDate ? new Date(exitDate).toISOString() : undefined,
        entry_price: Number(entryPrice),
        exit_price: exitPrice !== '' ? Number(exitPrice) : undefined,
        quantity: Number(quantity),
        contract_multiplier: contractMultiplier,
        stop_loss: stopLoss !== '' ? Number(stopLoss) : undefined,
        target_price: targetPrice !== '' ? Number(targetPrice) : undefined,
        brokerage_fee: Number(brokerageFee) || 0,
        other_charges: totalOtherCharges,
        notes,
        mistakes,
        lessons_learned: lessonsLearned,
        rating,
        is_rule_followed: isRuleFollowed,
        market_metadata: {
          currency: activeCurrency,
          marketGroup,
          optionType: market === 'options' || market === 'indian_options' ? optionType : undefined,
          optionStrike: market === 'options' || market === 'indian_options' ? optionStrike : undefined,
          optionExpiry: market === 'options' || market === 'indian_options' ? optionExpiry : undefined,
          delta: market === 'options' || market === 'indian_options' ? delta : undefined,
          futuresMargin: market === 'futures' || market === 'indian_futures' ? futuresMargin : undefined,
          forexLeverage: market === 'forex' ? forexLeverage : undefined,
          forexPipSize: market === 'forex' ? forexPipSize : undefined,
          forexLotSize: market === 'forex' ? forexLotSize : undefined,
          cryptoFundingFee: market === 'crypto' ? cryptoFundingFee : undefined,
          cryptoNetworkFee: market === 'crypto' ? cryptoNetworkFee : undefined,
        },
      });

      if (alsoAddToWatchlist) {
        addWatchlistItem({
          name:
            marketGroup === 'indian'
              ? 'Indian Market'
              : marketGroup === 'crypto'
              ? 'Crypto'
              : marketGroup === 'forex'
              ? 'Forex Pairs'
              : 'Global Watchlist',
          instrument: symbol.toUpperCase().trim(),
          market,
          exchange,
          currency: activeCurrency,
          current_price: Number(entryPrice),
          planned_entry: Number(entryPrice),
          stop_loss: stopLoss !== '' ? Number(stopLoss) : undefined,
          target_price: targetPrice !== '' ? Number(targetPrice) : undefined,
          market_bias: direction === 'long' ? 'bullish' : 'bearish',
          notes,
        });
      }

      navigate('/journal');
    } catch (err: any) {
      setError(err?.message || 'Failed to save trade');
      setIsSubmitting(false);
    }
  };

  // Filtered quick watchlist suggestions for the active group
  const matchingWatchlist = watchlistItems.filter((w) => getMarketGroup(w.market) === marketGroup);

  // Popular quick symbols per market group
  const quickSymbols: Record<MarketGroup, Array<{ sym: string; subMarket: MarketType; exch: string }>> = {
    indian: [
      { sym: 'NIFTY 50', subMarket: 'indian_options', exch: 'NSE NFO' },
      { sym: 'BANKNIFTY', subMarket: 'indian_options', exch: 'NSE NFO' },
      { sym: 'RELIANCE', subMarket: 'indian_stocks', exch: 'NSE' },
      { sym: 'TCS', subMarket: 'indian_stocks', exch: 'NSE' },
      { sym: 'HDFCBANK', subMarket: 'indian_stocks', exch: 'NSE' },
      { sym: 'CRUDEOIL', subMarket: 'indian_commodities', exch: 'MCX' },
      { sym: 'GOLD', subMarket: 'indian_commodities', exch: 'MCX' },
    ],
    crypto: [
      { sym: 'BTC/USDT', subMarket: 'crypto', exch: 'Binance' },
      { sym: 'ETH/USDT', subMarket: 'crypto', exch: 'Binance' },
      { sym: 'SOL/USDT', subMarket: 'crypto', exch: 'Binance' },
      { sym: 'XRP/USDT', subMarket: 'crypto', exch: 'Bybit' },
    ],
    forex: [
      { sym: 'EUR/USD', subMarket: 'forex', exch: 'FX' },
      { sym: 'GBP/USD', subMarket: 'forex', exch: 'FX' },
      { sym: 'USD/JPY', subMarket: 'forex', exch: 'FX' },
      { sym: 'XAU/USD', subMarket: 'forex', exch: 'FX' },
      { sym: 'AUD/USD', subMarket: 'forex', exch: 'FX' },
    ],
    global: [
      { sym: 'NVDA', subMarket: 'stocks', exch: 'NASDAQ' },
      { sym: 'AAPL', subMarket: 'stocks', exch: 'NASDAQ' },
      { sym: 'TSLA', subMarket: 'stocks', exch: 'NASDAQ' },
      { sym: 'SPY', subMarket: 'options', exch: 'CBOE' },
      { sym: 'XAU/USD (GOLD)', subMarket: 'commodities', exch: 'COMEX' },
    ],
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
              Log Trade Entry
            </h1>
            <p className="text-xs text-slate-600">
              Choose Indian Market (INR ₹), Crypto (USD $), Forex (USD $), or Global Markets (USD $)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant={isIndian ? 'warning' : 'info'} size="md" className="font-mono font-bold px-3 py-1.5">
            Currency: {activeCurrency} ({currencySym})
          </Badge>
          <Button variant="outline" size="sm" onClick={() => navigate('/watchlist')} className="text-xs">
            <Eye className="h-3.5 w-3.5 mr-1" /> Open Watchlist
          </Button>
        </div>
      </div>

      {/* Separate Market Segment Tabs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => handleGroupSwitch('indian')}
          className={`p-4 rounded-2xl border text-left transition-all flex items-center gap-3 ${
            marketGroup === 'indian'
              ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white border-orange-500 shadow-lg shadow-orange-500/20'
              : 'bg-white/90 text-slate-700 border-slate-200 hover:border-orange-300'
          }`}
        >
          <div
            className={`p-2.5 rounded-xl ${
              marketGroup === 'indian' ? 'bg-white/20 text-white' : 'bg-orange-50 text-orange-600'
            }`}
          >
            <IndianRupee className="h-5 w-5" />
          </div>
          <div>
            <p className="font-extrabold text-sm">Indian Market</p>
            <p className={`text-[11px] ${marketGroup === 'indian' ? 'text-orange-100' : 'text-slate-500'}`}>
              NSE / BSE / MCX • INR (₹)
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleGroupSwitch('crypto')}
          className={`p-4 rounded-2xl border text-left transition-all flex items-center gap-3 ${
            marketGroup === 'crypto'
              ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-blue-600 shadow-lg shadow-blue-500/20'
              : 'bg-white/90 text-slate-700 border-slate-200 hover:border-blue-300'
          }`}
        >
          <div
            className={`p-2.5 rounded-xl ${
              marketGroup === 'crypto' ? 'bg-white/20 text-white' : 'bg-blue-50 text-blue-600'
            }`}
          >
            <Coins className="h-5 w-5" />
          </div>
          <div>
            <p className="font-extrabold text-sm">Crypto Market</p>
            <p className={`text-[11px] ${marketGroup === 'crypto' ? 'text-blue-100' : 'text-slate-500'}`}>
              Spot & Perps • USD ($)
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleGroupSwitch('forex')}
          className={`p-4 rounded-2xl border text-left transition-all flex items-center gap-3 ${
            marketGroup === 'forex'
              ? 'bg-gradient-to-r from-sky-600 to-blue-600 text-white border-sky-600 shadow-lg shadow-sky-500/20'
              : 'bg-white/90 text-slate-700 border-slate-200 hover:border-sky-300'
          }`}
        >
          <div
            className={`p-2.5 rounded-xl ${
              marketGroup === 'forex' ? 'bg-white/20 text-white' : 'bg-sky-50 text-sky-600'
            }`}
          >
            <ArrowRightLeft className="h-5 w-5" />
          </div>
          <div>
            <p className="font-extrabold text-sm">Forex Pairs</p>
            <p className={`text-[11px] ${marketGroup === 'forex' ? 'text-sky-100' : 'text-slate-500'}`}>
              FX Majors & Crosses • USD ($)
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleGroupSwitch('global')}
          className={`p-4 rounded-2xl border text-left transition-all flex items-center gap-3 ${
            marketGroup === 'global'
              ? 'bg-gradient-to-r from-slate-800 to-slate-900 text-white border-slate-800 shadow-lg'
              : 'bg-white/90 text-slate-700 border-slate-200 hover:border-slate-300'
          }`}
        >
          <div
            className={`p-2.5 rounded-xl ${
              marketGroup === 'global' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            <Globe className="h-5 w-5" />
          </div>
          <div>
            <p className="font-extrabold text-sm">Global / Commodities</p>
            <p className={`text-[11px] ${marketGroup === 'global' ? 'text-slate-300' : 'text-slate-500'}`}>
              US Stocks / COMEX • USD ($)
            </p>
          </div>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
          {error}
        </div>
      )}

      {watchlistAddedMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>{watchlistAddedMsg}</span>
        </div>
      )}

      {/* Main Form & Calculation Sidebar */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Form Inputs */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Pick from Watchlist / Presets */}
          <Card className="p-4 space-y-3 bg-gradient-to-r from-sky-50/90 to-orange-50/90 border-blue-200/80">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Eye className="h-4 w-4 text-blue-600" /> Quick Fill from Watchlist or Popular Symbols
              </span>

              {watchlistItems.length > 0 && (
                <select
                  onChange={(e) => {
                    if (e.target.value) handleSelectWatchlistItem(e.target.value);
                  }}
                  defaultValue=""
                  className="h-8 rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-800 font-medium"
                >
                  <option value="">Load from My Watchlist ({watchlistItems.length})...</option>
                  {watchlistItems.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.instrument} ({w.exchange || w.market}) — {getMarketCurrency(w.market)}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(matchingWatchlist.length > 0
                ? matchingWatchlist.map((w) => ({
                    sym: w.instrument,
                    subMarket: w.market,
                    exch: w.exchange || '',
                    watchlistId: w.id,
                  }))
                : quickSymbols[marketGroup].map((q) => ({ ...q, watchlistId: undefined }))
              ).map((item, idx) => (
                <button
                  key={`${item.sym}-${idx}`}
                  type="button"
                  onClick={() => {
                    if (item.watchlistId) {
                      handleSelectWatchlistItem(item.watchlistId);
                    } else {
                      handleMarketChange(item.subMarket);
                      setSymbol(item.sym);
                      setExchange(item.exch);
                    }
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                    symbol === item.sym
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-blue-400'
                  }`}
                >
                  {item.sym}
                </button>
              ))}
            </div>
          </Card>

          {/* Section 1: Trade Context */}
          <Card className="p-5 space-y-4">
            <CardHeader className="pb-2 border-b-0 mb-1 flex flex-row items-center justify-between">
              <CardTitle>
                {marketGroup === 'indian'
                  ? 'Indian Market Trade Details (INR ₹)'
                  : marketGroup === 'crypto'
                  ? 'Crypto Trade Details (USD $)'
                  : marketGroup === 'forex'
                  ? 'Forex Pair Trade Details (USD $)'
                  : 'Global Market Trade Details (USD $)'}
              </CardTitle>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleQuickSaveToWatchlist}
                className="text-xs h-7 px-2.5"
              >
                <BookmarkPlus className="h-3.5 w-3.5 mr-1 text-orange-600" /> Save to Watchlist
              </Button>
            </CardHeader>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Select
                label="Trading Account"
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
              >
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.account_name} ({a.broker})
                  </option>
                ))}
              </Select>

              {/* Market sub-type selector tailored to selected group */}
              {marketGroup === 'indian' ? (
                <Select
                  label="Indian Segment (INR ₹)"
                  value={market}
                  onChange={(e) => handleMarketChange(e.target.value as MarketType)}
                >
                  <option value="indian_stocks">Indian Stocks / Equity (NSE/BSE)</option>
                  <option value="indian_options">Indian Options (Nifty / BankNifty / F&O)</option>
                  <option value="indian_futures">Indian Futures (NFO)</option>
                  <option value="indian_commodities">MCX Commodities (Gold / Crude / Silver)</option>
                </Select>
              ) : marketGroup === 'crypto' ? (
                <Select label="Market Segment" value="crypto" disabled>
                  <option value="crypto">Cryptocurrency (USD $)</option>
                </Select>
              ) : marketGroup === 'forex' ? (
                <Select label="Market Segment" value="forex" disabled>
                  <option value="forex">Forex Currency Pairs (USD $)</option>
                </Select>
              ) : (
                <Select
                  label="Global Segment (USD $)"
                  value={market}
                  onChange={(e) => handleMarketChange(e.target.value as MarketType)}
                >
                  <option value="stocks">US / Global Stocks</option>
                  <option value="options">Global Options</option>
                  <option value="futures">Global Futures</option>
                  <option value="commodities">Global Commodities (Gold / Oil)</option>
                  <option value="investing">Long-term Investment</option>
                </Select>
              )}

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">Direction</label>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    variant={direction === 'long' ? 'profit' : 'outline'}
                    size="sm"
                    onClick={() => setDirection('long')}
                    className="w-full h-10 text-xs font-bold"
                  >
                    LONG ▲
                  </Button>
                  <Button
                    type="button"
                    variant={direction === 'short' ? 'danger' : 'outline'}
                    size="sm"
                    onClick={() => setDirection('short')}
                    className="w-full h-10 text-xs font-bold"
                  >
                    SHORT ▼
                  </Button>
                </div>
              </div>

              <Input
                label={
                  marketGroup === 'forex'
                    ? 'Currency Pair'
                    : marketGroup === 'crypto'
                    ? 'Crypto Pair / Coin'
                    : marketGroup === 'indian'
                    ? 'NSE / BSE / MCX Symbol'
                    : 'Symbol / Ticker'
                }
                value={symbol}
                onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                placeholder={
                  marketGroup === 'indian'
                    ? 'e.g. RELIANCE, NIFTY, BANKNIFTY'
                    : marketGroup === 'crypto'
                    ? 'e.g. BTC/USDT, ETH/USDT'
                    : marketGroup === 'forex'
                    ? 'e.g. EUR/USD, GBP/USD, XAU/USD'
                    : 'e.g. NVDA, AAPL, GOLD'
                }
                required
              />

              <Input
                label="Exchange / Broker Feed"
                value={exchange}
                onChange={(e) => setExchange(e.target.value)}
                placeholder={
                  marketGroup === 'indian'
                    ? 'NSE, BSE, MCX'
                    : marketGroup === 'crypto'
                    ? 'Binance, Bybit, Delta'
                    : marketGroup === 'forex'
                    ? 'FX, OANDA, IC Markets'
                    : 'NASDAQ, NYSE, COMEX'
                }
              />

              <Select
                label="Trading Style"
                value={tradingStyle}
                onChange={(e) => setTradingStyle(e.target.value as TradingStyle)}
              >
                <option value="scalping">Scalping (Seconds to Minutes)</option>
                <option value="intraday">Intraday (Day Trade)</option>
                <option value="swing">Swing (Days to Weeks)</option>
                <option value="positional">Positional (Weeks to Months)</option>
                <option value="long_term">Long-Term Investment</option>
              </Select>

              <Select
                label="Strategy"
                value={strategyId}
                onChange={(e) => setStrategyId(e.target.value)}
              >
                <option value="">No Strategy / Discretionary</option>
                {strategies.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </Select>

              <Input
                label="Setup Tag"
                value={setup}
                onChange={(e) => setSetup(e.target.value)}
                placeholder="e.g. ORB, Liquidity Sweep, Breakout"
              />

              <Select
                label="Market Condition"
                value={marketCondition}
                onChange={(e) => setMarketCondition(e.target.value as MarketCondition)}
              >
                <option value="trending_up">Strong Uptrend</option>
                <option value="trending_down">Strong Downtrend</option>
                <option value="ranging">Ranging / Choppy</option>
                <option value="volatile">High Volatility (News / RBI / Fed)</option>
                <option value="consolidation">Consolidation / Low Volume</option>
              </Select>
            </div>
          </Card>

          {/* Section 2: Market Specific Fields */}
          {(market === 'options' || market === 'indian_options') && (
            <Card className="p-5 space-y-4 border-blue-200 bg-blue-50/70">
              <div className="flex items-center gap-2">
                <Info className="h-4 w-4 text-blue-600" />
                <h3 className="text-xs font-bold text-blue-800 uppercase tracking-wider">
                  {market === 'indian_options' ? 'Indian F&O Options Details (INR ₹)' : 'Options Contract Specifications (USD $)'}
                </h3>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <Select
                  label="Option Type"
                  value={optionType}
                  onChange={(e) => setOptionType(e.target.value as 'call' | 'put')}
                >
                  <option value="call">CALL (CE)</option>
                  <option value="put">PUT (PE)</option>
                </Select>
                <Input
                  label={`Strike Price (${currencySym})`}
                  type="number"
                  value={optionStrike}
                  onChange={(e) => setOptionStrike(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="Strike Price"
                />
                <Input
                  label="Expiry Date"
                  type="date"
                  value={optionExpiry}
                  onChange={(e) => setOptionExpiry(e.target.value)}
                />
                <Input
                  label="Estimated Delta"
                  type="number"
                  step="0.05"
                  value={delta}
                  onChange={(e) => setDelta(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="0.50"
                />
              </div>
            </Card>
          )}

          {(market === 'futures' || market === 'indian_futures') && (
            <Card className="p-5 space-y-4 border-orange-200 bg-orange-50/70">
              <div className="flex items-center gap-2">
                <Info className="h-4 w-4 text-orange-600" />
                <h3 className="text-xs font-bold text-orange-800 uppercase tracking-wider">
                  Futures Contract Specifications ({activeCurrency} {currencySym})
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label={`Margin Requirement (${currencySym})`}
                  type="number"
                  value={futuresMargin}
                  onChange={(e) => setFuturesMargin(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="Initial margin posted"
                />
              </div>
            </Card>
          )}

          {market === 'forex' && (
            <Card className="p-5 space-y-4 border-sky-200 bg-sky-50/70">
              <div className="flex items-center gap-2">
                <Info className="h-4 w-4 text-sky-600" />
                <h3 className="text-xs font-bold text-sky-800 uppercase tracking-wider">
                  Forex Pair Specifications (USD $)
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Input
                  label="Lot Size (Standard = 1.0)"
                  type="number"
                  step="0.01"
                  value={forexLotSize}
                  onChange={(e) => setForexLotSize(Number(e.target.value))}
                />
                <Input
                  label="Pip Size"
                  type="number"
                  step="0.0001"
                  value={forexPipSize}
                  onChange={(e) => setForexPipSize(Number(e.target.value))}
                />
                <Input
                  label="Leverage (e.g. 30 for 30:1)"
                  type="number"
                  value={forexLeverage}
                  onChange={(e) => setForexLeverage(Number(e.target.value))}
                />
              </div>
            </Card>
          )}

          {market === 'crypto' && (
            <Card className="p-5 space-y-4 border-blue-200 bg-blue-50/70">
              <div className="flex items-center gap-2">
                <Info className="h-4 w-4 text-blue-600" />
                <h3 className="text-xs font-bold text-blue-800 uppercase tracking-wider">
                  Crypto Funding & Network Fees (USD $)
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Funding Fee ($)"
                  type="number"
                  step="0.01"
                  value={cryptoFundingFee}
                  onChange={(e) => setCryptoFundingFee(Number(e.target.value))}
                />
                <Input
                  label="Network / Gas Fee ($)"
                  type="number"
                  step="0.01"
                  value={cryptoNetworkFee}
                  onChange={(e) => setCryptoNetworkFee(Number(e.target.value))}
                />
              </div>
            </Card>
          )}

          {/* Section 3: Execution & Pricing */}
          <Card className="p-5 space-y-4">
            <CardHeader className="pb-2 border-b-0 mb-1 flex flex-row items-center justify-between">
              <CardTitle>Execution & Risk Pricing ({activeCurrency})</CardTitle>
              <span className="text-xs font-mono font-bold text-slate-500">
                Prices in {activeCurrency} ({currencySym})
              </span>
            </CardHeader>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Entry Date & Time"
                type="datetime-local"
                value={entryDate}
                onChange={(e) => setEntryDate(e.target.value)}
                required
              />

              <Input
                label="Exit Date & Time (Optional if Open)"
                type="datetime-local"
                value={exitDate}
                onChange={(e) => setExitDate(e.target.value)}
              />

              <Input
                label={market === 'indian_options' ? 'Total Qty (Lots × Lot Size)' : 'Quantity / Units'}
                type="number"
                step="any"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value === '' ? '' : Number(e.target.value))}
                required
              />

              <Input
                label={`Entry Price (${currencySym})`}
                type="number"
                step="any"
                value={entryPrice}
                onChange={(e) => setEntryPrice(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="0.00"
                required
              />

              <Input
                label={`Exit Price (${currencySym}) — Optional`}
                type="number"
                step="any"
                value={exitPrice}
                onChange={(e) => setExitPrice(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="Leave empty if Open"
              />

              <Input
                label="Contract Multiplier"
                type="number"
                value={contractMultiplier}
                onChange={(e) => setContractMultiplier(Number(e.target.value))}
                helperText="1 for stocks/crypto/Indian F&O qty, 100 for US options"
              />

              <Input
                label={`Stop Loss (${currencySym})`}
                type="number"
                step="any"
                value={stopLoss}
                onChange={(e) => setStopLoss(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="For initial risk calc"
              />

              <Input
                label={`Profit Target (${currencySym})`}
                type="number"
                step="any"
                value={targetPrice}
                onChange={(e) => setTargetPrice(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="For planned reward calc"
              />

              <div className="grid grid-cols-2 gap-2">
                <Input
                  label={`Brokerage (${currencySym})`}
                  type="number"
                  step="0.01"
                  value={brokerageFee}
                  onChange={(e) => setBrokerageFee(Number(e.target.value))}
                />
                <Input
                  label={`Charges (${currencySym})`}
                  type="number"
                  step="0.01"
                  value={otherCharges}
                  onChange={(e) => setOtherCharges(Number(e.target.value))}
                />
              </div>
            </div>
          </Card>

          {/* Section 4: Notes & Trade Psychology */}
          <Card className="p-5 space-y-4">
            <CardHeader className="pb-2 border-b-0 mb-1">
              <CardTitle>Trade Notes & Psychology Reflection</CardTitle>
            </CardHeader>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Execution Notes & Technical Thesis
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white p-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-sm"
                  placeholder="Why did you take this trade? What did price action or volume look like?"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Lessons Learned & Takeaways
                </label>
                <input
                  type="text"
                  value={lessonsLearned}
                  onChange={(e) => setLessonsLearned(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-sm"
                  placeholder="Key takeaway to reinforce future discipline"
                />
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-700 font-medium">
                  <input
                    type="checkbox"
                    checked={isRuleFollowed}
                    onChange={(e) => setIsRuleFollowed(e.target.checked)}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 h-4 w-4 bg-white"
                  />
                  <span>I followed my trading plan strictly</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-700 font-medium">
                  <input
                    type="checkbox"
                    checked={alsoAddToWatchlist}
                    onChange={(e) => setAlsoAddToWatchlist(e.target.checked)}
                    className="rounded border-slate-300 text-orange-600 focus:ring-orange-500 h-4 w-4 bg-white"
                  />
                  <span>Also add {symbol || 'this instrument'} to my Watchlist</span>
                </label>
              </div>
            </div>
          </Card>
        </div>

        {/* Right 1 Col: Live Financial & Risk Engine Summary */}
        <div className="space-y-6">
          <Card className="p-5 sticky top-24 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Calculator className="h-4 w-4 text-blue-600" /> PREVIEW ({activeCurrency})
              </span>
              <Badge variant={exitPrice !== '' ? 'info' : 'outline'} size="sm">
                {exitPrice !== '' ? 'CLOSED TRADE' : 'OPEN POSITION'}
              </Badge>
            </div>

            {previewCalculation ? (
              <div className="space-y-4">
                {exitPrice !== '' ? (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center">
                    <span className="text-[11px] font-semibold text-slate-500 uppercase">
                      Calculated Net P&L ({activeCurrency})
                    </span>
                    <p
                      className={`text-2xl font-bold font-mono tracking-tight mt-1 ${
                        previewCalculation.netPnl >= 0 ? 'text-emerald-600' : 'text-red-600'
                      }`}
                    >
                      {formatCurrency(previewCalculation.netPnl, activeCurrency)}
                    </p>
                    <p
                      className={`text-xs font-mono font-semibold mt-0.5 ${
                        previewCalculation.netPnl >= 0 ? 'text-emerald-600' : 'text-red-600'
                      }`}
                    >
                      {formatPercent(previewCalculation.pnlPercentage)}
                    </p>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 text-center">
                    <span className="text-[11px] font-semibold text-blue-700 uppercase">
                      Position Value ({activeCurrency})
                    </span>
                    <p className="text-2xl font-bold font-mono tracking-tight text-slate-900 mt-1">
                      {formatCurrency(previewCalculation.entryNotional, activeCurrency)}
                    </p>
                    <span className="text-[11px] text-slate-500">Position opened</span>
                  </div>
                )}

                {/* Risk Warning Alert if breached */}
                {isRiskBreached && (
                  <div className="p-3 rounded-xl bg-orange-50 border border-orange-200 text-xs text-orange-800 flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-orange-600 mt-0.5" />
                    <div>
                      <p className="font-bold">Risk Limit Exceeded!</p>
                      <p className="text-[11px] text-orange-700 mt-0.5">
                        Initial risk ({formatCurrency(riskAmount, activeCurrency)}) exceeds your max risk per trade ({formatCurrency(maxAllowedRisk, activeCurrency)}).
                      </p>
                    </div>
                  </div>
                )}

                {/* Metric breakdown */}
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Entry Notional:</span>
                    <span className="font-mono text-slate-900 font-semibold">
                      {formatCurrency(previewCalculation.entryNotional, activeCurrency)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Initial Risk Amount:</span>
                    <span className="font-mono text-red-600 font-semibold">
                      {formatCurrency(previewCalculation.initialRiskAmount, activeCurrency)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Potential Reward:</span>
                    <span className="font-mono text-emerald-600 font-semibold">
                      {formatCurrency(previewCalculation.potentialRewardAmount, activeCurrency)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Planned Risk/Reward:</span>
                    <span className="font-mono text-blue-600 font-bold">
                      1 : {previewCalculation.plannedRR.toFixed(2)}
                    </span>
                  </div>
                  {previewCalculation.actualRMultiple !== undefined && (
                    <div className="flex items-center justify-between text-slate-600">
                      <span>Realized R-Multiple:</span>
                      <span className="font-mono font-bold text-slate-900">
                        {previewCalculation.actualRMultiple > 0 ? '+' : ''}
                        {previewCalculation.actualRMultiple.toFixed(2)}R
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Total Fees & Charges:</span>
                    <span className="font-mono text-slate-700">
                      {formatCurrency(previewCalculation.totalCharges, activeCurrency)}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-xs text-slate-500">
                Enter price and quantity to calculate notional value and risk ratios in {activeCurrency}.
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              className="w-full text-xs font-bold py-2.5 shadow-md shadow-orange-500/20 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white"
              isLoading={isSubmitting}
            >
              <Save className="h-4 w-4 mr-1.5" /> Save {isIndian ? 'Indian' : market.toUpperCase()} Trade ({activeCurrency})
            </Button>
          </Card>
        </div>
      </form>
    </div>
  );
};
