import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PlusCircle,
  Save,
  Calculator,
  ArrowLeft,
  AlertTriangle,
  Info,
} from 'lucide-react';
import { Card, CardTitle, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { useTradeStore } from '../../store/tradeStore';
import { useAccountStore } from '../../store/accountStore';
import { useAuthStore } from '../../store/authStore';
import { MarketType, TradingStyle, TradeDirection, MarketCondition } from '../../types/calculations.types';
import { calculateTradePnl } from '../../lib/calculations/financialEngine';
import { formatCurrency, formatPercent } from '../../lib/utils';

export const AddTradePage: React.FC = () => {
  const navigate = useNavigate();
  const { addTrade, strategies } = useTradeStore();
  const { accounts, selectedAccountId } = useAccountStore();
  const { profile } = useAuthStore();

  // Core Form Fields
  const [accountId, setAccountId] = useState(selectedAccountId || (accounts[0]?.id || ''));
  const [symbol, setSymbol] = useState('');
  const [market, setMarket] = useState<MarketType>('stocks');
  const [exchange, setExchange] = useState('NASDAQ');
  const [tradingStyle, setTradingStyle] = useState<TradingStyle>('intraday');
  const [direction, setDirection] = useState<TradeDirection>('long');
  const [strategyId, setStrategyId] = useState<string>('');
  const [setup, setSetup] = useState('');
  const [marketCondition, setMarketCondition] = useState<MarketCondition>('trending_up');

  // Execution & Sizing
  const [entryDate, setEntryDate] = useState(new Date().toISOString().slice(0, 16));
  const [exitDate, setExitDate] = useState('');
  const [entryPrice, setEntryPrice] = useState<number | ''>('');
  const [exitPrice, setExitPrice] = useState<number | ''>('');
  const [quantity, setQuantity] = useState<number | ''>(100);
  const [contractMultiplier, setContractMultiplier] = useState<number>(1);

  // Risk parameters
  const [stopLoss, setStopLoss] = useState<number | ''>('');
  const [targetPrice, setTargetPrice] = useState<number | ''>('');
  const [brokerageFee, setBrokerageFee] = useState<number>(2.5);
  const [otherCharges, setOtherCharges] = useState<number>(0.5);

  // Notes & Psychology
  const [notes, setNotes] = useState('');
  const [mistakes, setMistakes] = useState<string[]>([]);
  const [lessonsLearned, setLessonsLearned] = useState('');
  const [rating, setRating] = useState(5);
  const [isRuleFollowed, setIsRuleFollowed] = useState(true);

  // Market-Specific State Payloads
  const [optionType, setOptionType] = useState<'call' | 'put'>('call');
  const [optionStrike, setOptionStrike] = useState<number | ''>('');
  const [optionExpiry, setOptionExpiry] = useState('');
  const [delta, setDelta] = useState<number | ''>(0.5);
  const [futuresMargin, setFuturesMargin] = useState<number | ''>('');
  const [forexLeverage, setForexLeverage] = useState<number>(30);
  const [cryptoFundingFee, setCryptoFundingFee] = useState<number>(0);

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // When changing market, adjust default multipliers
  const handleMarketChange = (newMarket: MarketType) => {
    setMarket(newMarket);
    if (newMarket === 'options') {
      setContractMultiplier(100);
    } else if (newMarket === 'futures') {
      setContractMultiplier(50);
    } else {
      setContractMultiplier(1);
    }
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
      otherCharges: Number(otherCharges) || 0,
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
  ]);

  // Risk limit warning check
  const activeAccount = accounts.find((a) => a.id === accountId);
  const riskAmount = previewCalculation ? previewCalculation.initialRiskAmount : 0;
  const maxAllowedRisk = activeAccount && profile
    ? (activeAccount.current_balance * (profile.risk_per_trade_pct || 1)) / 100
    : 500;
  const isRiskBreached = riskAmount > maxAllowedRisk && riskAmount > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symbol || !entryPrice || !quantity) {
      setError('Please provide Symbol, Entry Price, and Quantity');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await addTrade({
        account_id: accountId || accounts[0]?.id,
        symbol: symbol.toUpperCase(),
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
        other_charges: Number(otherCharges) || 0,
        notes,
        mistakes,
        lessons_learned: lessonsLearned,
        rating,
        is_rule_followed: isRuleFollowed,
        market_metadata: {
          optionType: market === 'options' ? optionType : undefined,
          optionStrike: market === 'options' ? optionStrike : undefined,
          optionExpiry: market === 'options' ? optionExpiry : undefined,
          delta: market === 'options' ? delta : undefined,
          futuresMargin: market === 'futures' ? futuresMargin : undefined,
          forexLeverage: market === 'forex' ? forexLeverage : undefined,
          cryptoFundingFee: market === 'crypto' ? cryptoFundingFee : undefined,
        },
      });

      navigate('/journal');
    } catch (err: any) {
      setError(err?.message || 'Failed to save trade');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              Log Trade Entry
            </h1>
            <p className="text-xs text-slate-400">
              Record new market execution with automated risk & P&L calculations
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-950/60 border border-red-800 text-xs text-red-300">
          {error}
        </div>
      )}

      {/* Main Form & Calculation Sidebar */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Form Inputs */}
        <div className="lg:col-span-2 space-y-6">
          {/* Section 1: Trade Context */}
          <Card className="p-5 space-y-4 border-slate-800 bg-slate-900/90">
            <CardHeader className="pb-2 border-b-0 mb-1">
              <CardTitle>Trade Classification</CardTitle>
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

              <Select
                label="Market"
                value={market}
                onChange={(e) => handleMarketChange(e.target.value as MarketType)}
              >
                <option value="stocks">Equities / Stocks</option>
                <option value="options">Options Contracts</option>
                <option value="futures">Futures Contracts</option>
                <option value="crypto">Cryptocurrency</option>
                <option value="forex">Forex</option>
                <option value="investing">Long-term Investment</option>
              </Select>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-300">Direction</label>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    variant={direction === 'long' ? 'profit' : 'outline'}
                    size="sm"
                    onClick={() => setDirection('long')}
                    className="w-full text-xs font-bold"
                  >
                    LONG ▲
                  </Button>
                  <Button
                    type="button"
                    variant={direction === 'short' ? 'danger' : 'outline'}
                    size="sm"
                    onClick={() => setDirection('short')}
                    className="w-full text-xs font-bold"
                  >
                    SHORT ▼
                  </Button>
                </div>
              </div>

              <Input
                label="Symbol / Ticker"
                value={symbol}
                onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                placeholder="e.g. NVDA, SPY, BTC/USDT"
                required
              />

              <Input
                label="Exchange"
                value={exchange}
                onChange={(e) => setExchange(e.target.value)}
                placeholder="NASDAQ, NYSE, CBOE, Binance"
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
                placeholder="e.g. ORB, VWAP Rejection, Bull Flag"
              />

              <Select
                label="Market Condition"
                value={marketCondition}
                onChange={(e) => setMarketCondition(e.target.value as MarketCondition)}
              >
                <option value="trending_up">Strong Uptrend</option>
                <option value="trending_down">Strong Downtrend</option>
                <option value="ranging">Ranging / Choppy</option>
                <option value="volatile">High Volatility (News / Earnings)</option>
                <option value="consolidation">Consolidation / Low Volume</option>
              </Select>
            </div>
          </Card>

          {/* Section 2: Market Specific Fields (Section 10) */}
          {market === 'options' && (
            <Card className="p-5 space-y-4 border-blue-900/60 bg-blue-950/20">
              <div className="flex items-center gap-2">
                <Info className="h-4 w-4 text-blue-400" />
                <h3 className="text-xs font-bold text-blue-300 uppercase tracking-wider">
                  Options Contract Specifications
                </h3>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <Select
                  label="Option Type"
                  value={optionType}
                  onChange={(e) => setOptionType(e.target.value as 'call' | 'put')}
                >
                  <option value="call">CALL</option>
                  <option value="put">PUT</option>
                </Select>
                <Input
                  label="Strike Price"
                  type="number"
                  value={optionStrike}
                  onChange={(e) => setOptionStrike(Number(e.target.value))}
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
                  onChange={(e) => setDelta(Number(e.target.value))}
                  placeholder="0.50"
                />
              </div>
            </Card>
          )}

          {/* Section 3: Execution & Pricing */}
          <Card className="p-5 space-y-4 border-slate-800 bg-slate-900/90">
            <CardHeader className="pb-2 border-b-0 mb-1">
              <CardTitle>Execution & Risk Pricing</CardTitle>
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
                label="Quantity / Contracts / Units"
                type="number"
                step="any"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value === '' ? '' : Number(e.target.value))}
                required
              />

              <Input
                label="Entry Price"
                type="number"
                step="any"
                value={entryPrice}
                onChange={(e) => setEntryPrice(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="0.00"
                required
              />

              <Input
                label="Exit Price (Leave empty if Open)"
                type="number"
                step="any"
                value={exitPrice}
                onChange={(e) => setExitPrice(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="0.00"
              />

              <Input
                label="Contract Multiplier"
                type="number"
                value={contractMultiplier}
                onChange={(e) => setContractMultiplier(Number(e.target.value))}
                helperText="1 for stocks/crypto, 100 for options"
              />

              <Input
                label="Stop Loss Price"
                type="number"
                step="any"
                value={stopLoss}
                onChange={(e) => setStopLoss(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="For initial risk calc"
              />

              <Input
                label="Profit Target Price"
                type="number"
                step="any"
                value={targetPrice}
                onChange={(e) => setTargetPrice(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="For planned reward calc"
              />

              <div className="grid grid-cols-2 gap-2">
                <Input
                  label="Brokerage"
                  type="number"
                  step="0.01"
                  value={brokerageFee}
                  onChange={(e) => setBrokerageFee(Number(e.target.value))}
                />
                <Input
                  label="Charges"
                  type="number"
                  step="0.01"
                  value={otherCharges}
                  onChange={(e) => setOtherCharges(Number(e.target.value))}
                />
              </div>
            </div>
          </Card>

          {/* Section 4: Notes & Trade Psychology */}
          <Card className="p-5 space-y-4 border-slate-800 bg-slate-900/90">
            <CardHeader className="pb-2 border-b-0 mb-1">
              <CardTitle>Trade Notes & Psychology Reflection</CardTitle>
            </CardHeader>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-300">
                  Execution Notes & Technical Thesis
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-lg border border-slate-700/80 bg-slate-950/80 p-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  placeholder="Why did you take this trade? What did the order flow or price action look like?"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-300">
                  Lessons Learned & Takeaways
                </label>
                <input
                  type="text"
                  value={lessonsLearned}
                  onChange={(e) => setLessonsLearned(e.target.value)}
                  className="w-full rounded-lg border border-slate-700/80 bg-slate-950/80 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  placeholder="Key takeaway to reinforce future discipline"
                />
              </div>

              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={isRuleFollowed}
                    onChange={(e) => setIsRuleFollowed(e.target.checked)}
                    className="rounded border-slate-700 text-primary focus:ring-primary h-4 w-4 bg-slate-900"
                  />
                  <span>I followed my trading plan strictly</span>
                </label>
              </div>
            </div>
          </Card>
        </div>

        {/* Right 1 Col: Live Financial & Risk Engine Summary */}
        <div className="space-y-6">
          <Card className="p-5 border-slate-800 bg-slate-900/95 sticky top-24 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Calculator className="h-4 w-4 text-blue-400" /> FINANCIAL PREVIEW
              </span>
              <Badge variant={exitPrice !== '' ? 'info' : 'outline'} size="sm">
                {exitPrice !== '' ? 'CLOSED TRADE' : 'OPEN POSITION'}
              </Badge>
            </div>

            {previewCalculation ? (
              <div className="space-y-4">
                {/* Net P&L (if closed) or Notional Value */}
                {exitPrice !== '' ? (
                  <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 text-center">
                    <span className="text-[11px] font-semibold text-slate-400 uppercase">
                      Calculated Net P&L
                    </span>
                    <p
                      className={`text-2xl font-bold font-mono tracking-tight mt-1 ${
                        previewCalculation.netPnl >= 0 ? 'text-profit' : 'text-loss'
                      }`}
                    >
                      {formatCurrency(previewCalculation.netPnl)}
                    </p>
                    <p
                      className={`text-xs font-mono font-medium mt-0.5 ${
                        previewCalculation.netPnl >= 0 ? 'text-profit' : 'text-loss'
                      }`}
                    >
                      {formatPercent(previewCalculation.pnlPercentage)}
                    </p>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 text-center">
                    <span className="text-[11px] font-semibold text-slate-400 uppercase">
                      Position Notional Value
                    </span>
                    <p className="text-2xl font-bold font-mono tracking-tight text-white mt-1">
                      {formatCurrency(previewCalculation.entryNotional)}
                    </p>
                    <span className="text-[11px] text-slate-400">Position opened</span>
                  </div>
                )}

                {/* Risk Warning Alert if breached */}
                {isRiskBreached && (
                  <div className="p-3 rounded-xl bg-amber-950/60 border border-amber-800 text-xs text-amber-300 flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
                    <div>
                      <p className="font-semibold">Risk Limit Exceeded!</p>
                      <p className="text-[11px] text-amber-400/90 mt-0.5">
                        Initial risk (${formatCurrency(riskAmount)}) exceeds your max risk per trade (${formatCurrency(maxAllowedRisk)}).
                      </p>
                    </div>
                  </div>
                )}

                {/* Metric breakdown */}
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Entry Notional:</span>
                    <span className="font-mono text-slate-200">
                      {formatCurrency(previewCalculation.entryNotional)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Initial Risk Amount:</span>
                    <span className="font-mono text-loss font-semibold">
                      {formatCurrency(previewCalculation.initialRiskAmount)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Potential Reward:</span>
                    <span className="font-mono text-profit font-semibold">
                      {formatCurrency(previewCalculation.potentialRewardAmount)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Planned Risk/Reward:</span>
                    <span className="font-mono text-blue-400 font-bold">
                      1 : {previewCalculation.plannedRR.toFixed(2)}
                    </span>
                  </div>
                  {previewCalculation.actualRMultiple !== undefined && (
                    <div className="flex items-center justify-between text-slate-400">
                      <span>Realized R-Multiple:</span>
                      <span className="font-mono font-bold text-slate-100">
                        {previewCalculation.actualRMultiple > 0 ? '+' : ''}
                        {previewCalculation.actualRMultiple.toFixed(2)}R
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Total Fees & Charges:</span>
                    <span className="font-mono text-slate-300">
                      {formatCurrency(previewCalculation.totalCharges)}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-xs text-slate-500">
                Enter price and quantity to calculate notional value and risk ratios.
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              className="w-full text-xs font-semibold py-2.5 shadow-lg shadow-blue-500/20"
              isLoading={isSubmitting}
            >
              <Save className="h-4 w-4 mr-1.5" /> Save Trade to Journal
            </Button>
          </Card>
        </div>
      </form>
    </div>
  );
};
