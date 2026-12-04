import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  User,
  Award,
  Globe,
  Wallet,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { useAuthStore } from '../../store/authStore';
import { useAccountStore } from '../../store/accountStore';
import { MarketType } from '../../types/calculations.types';

export const OnboardingWizard: React.FC = () => {
  const navigate = useNavigate();
  const { profile, completeOnboarding } = useAuthStore();
  const { createAccount } = useAccountStore();

  const [step, setStep] = useState(1);

  // Form states across the 6 steps
  const [displayName, setDisplayName] = useState(profile?.display_name || '');
  const [country, setCountry] = useState('US');
  const [timezone, setTimezone] = useState('America/New_York');
  const [baseCurrency, setBaseCurrency] = useState('USD');

  const [experienceLevel, setExperienceLevel] = useState<'beginner' | 'intermediate' | 'advanced' | 'professional'>('intermediate');

  const [marketsTraded, setMarketsTraded] = useState<MarketType[]>(['stocks', 'options']);

  const [accountName, setAccountName] = useState('Interactive Brokers Primary');
  const [broker, setBroker] = useState('Interactive Brokers');
  const [accountType, setAccountType] = useState<'trading' | 'margin' | 'cash' | 'investing' | 'prop_firm' | 'demo'>('margin');
  const [initialBalance, setInitialBalance] = useState(25000);

  const [riskPerTradePct, setRiskPerTradePct] = useState(1.0);
  const [maxDailyLoss, setMaxDailyLoss] = useState(500);
  const [maxWeeklyLoss, setMaxWeeklyLoss] = useState(1500);
  const [maxOpenPositions, setMaxOpenPositions] = useState(5);
  const [maxDailyTrades, setMaxDailyTrades] = useState(8);

  const [selectedGoals, setSelectedGoals] = useState<string[]>([
    'Improve discipline',
    'Manage risk',
    'Track profitability',
  ]);

  const toggleMarket = (market: MarketType) => {
    if (marketsTraded.includes(market)) {
      setMarketsTraded(marketsTraded.filter((m) => m !== market));
    } else {
      setMarketsTraded([...marketsTraded, market]);
    }
  };

  const toggleGoal = (goal: string) => {
    if (selectedGoals.includes(goal)) {
      setSelectedGoals(selectedGoals.filter((g) => g !== goal));
    } else {
      setSelectedGoals([...selectedGoals, goal]);
    }
  };

  const handleFinish = async () => {
    // 1. Save account
    await createAccount({
      account_name: accountName,
      broker,
      account_type: accountType,
      initial_balance: Number(initialBalance),
      current_balance: Number(initialBalance),
      currency: baseCurrency,
      is_default: true,
      is_archived: false,
      description: 'Primary trading account configured during setup',
    });

    // 2. Save profile and complete onboarding
    await completeOnboarding({
      display_name: displayName,
      country,
      timezone,
      base_currency: baseCurrency,
      experience_level: experienceLevel,
      markets_traded: marketsTraded,
      risk_per_trade_pct: Number(riskPerTradePct),
      max_daily_loss: Number(maxDailyLoss),
      max_weekly_loss: Number(maxWeeklyLoss),
      max_open_positions: Number(maxOpenPositions),
      max_daily_trades: Number(maxDailyTrades),
    });

    navigate('/');
  };

  const stepsHeader = [
    { num: 1, label: 'Profile', icon: User },
    { num: 2, label: 'Experience', icon: Award },
    { num: 3, label: 'Markets', icon: Globe },
    { num: 4, label: 'Account', icon: Wallet },
    { num: 5, label: 'Risk Rules', icon: ShieldCheck },
    { num: 6, label: 'Goals', icon: Target },
  ];

  return (
    <div className="min-h-[100dvh] w-full bg-gradient-to-br from-sky-100 via-blue-50 to-orange-100 relative overflow-x-hidden flex flex-col justify-between p-4 sm:p-6 max-w-4xl mx-auto">
      <div className="pointer-events-none fixed -top-40 -left-40 w-96 h-96 bg-sky-300/40 rounded-full blur-3xl z-0" />
      <div className="pointer-events-none fixed -bottom-40 -right-40 w-96 h-96 bg-orange-300/40 rounded-full blur-3xl z-0" />
      <div className="relative z-10 w-full flex flex-col justify-between min-h-full">
      {/* Top Header */}
      <div className="py-4 sm:py-6 border-b border-slate-200">
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">TRADER'S DIARY ONBOARDING</h1>
        <p className="text-xs text-slate-600 mt-1">
          Customize your risk engine, trading accounts, and performance goals.
        </p>

        {/* Step Indicators */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mt-4 sm:mt-6">
          {stepsHeader.map((s) => {
            const isDone = s.num < step;
            const isCurrent = s.num === step;
            return (
              <div
                key={s.num}
                className={`flex flex-col items-center gap-1.5 p-2 rounded-xl text-center border transition-all bg-white/80 ${
                  isCurrent
                    ? 'border-blue-500 bg-blue-50 text-blue-700 shadow-sm'
                    : isDone
                    ? 'border-emerald-500/40 bg-emerald-50 text-emerald-700'
                    : 'border-slate-200 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-center h-6 w-6 rounded-full bg-white border border-current text-xs font-bold">
                  {isDone ? <CheckCircle2 className="h-4 w-4" /> : s.num}
                </div>
                <span className="text-[11px] font-semibold hidden sm:inline">{s.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Step Content */}
      <div className="py-8 flex-1">
        {step === 1 && (
          <Card className="space-y-5">
            <h2 className="text-lg font-bold text-slate-900">Step 1: Personal Information</h2>
            <p className="text-xs text-slate-500">Configure your profile details and default base currency.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Display Name / Alias"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. John Doe"
              />
              <Select
                label="Country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
              >
                <option value="US">United States</option>
                <option value="IN">India</option>
                <option value="GB">United Kingdom</option>
                <option value="CA">Canada</option>
                <option value="AU">Australia</option>
                <option value="SG">Singapore</option>
                <option value="DE">Germany</option>
              </Select>
              <Select
                label="Preferred Timezone"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
              >
                <option value="America/New_York">Eastern Time (US / EST)</option>
                <option value="America/Chicago">Central Time (US / CST)</option>
                <option value="America/Los_Angeles">Pacific Time (US / PST)</option>
                <option value="Asia/Kolkata">India Standard Time (IST)</option>
                <option value="Europe/London">London (GMT / BST)</option>
                <option value="Asia/Tokyo">Tokyo (JST)</option>
              </Select>
              <Select
                label="Base Currency"
                value={baseCurrency}
                onChange={(e) => setBaseCurrency(e.target.value)}
              >
                <option value="USD">USD ($)</option>
                <option value="INR">INR (₹)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="AUD">AUD (A$)</option>
                <option value="CAD">CAD (C$)</option>
              </Select>
            </div>
          </Card>
        )}

        {step === 2 && (
          <Card className="space-y-5">
            <h2 className="text-lg font-bold text-slate-900">Step 2: Trading Experience</h2>
            <p className="text-xs text-slate-500">Select your active market experience level.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { id: 'beginner', title: 'Beginner', desc: '< 1 year trading, learning setups & risk principles' },
                { id: 'intermediate', title: 'Intermediate', desc: '1 - 3 years, executing consistent technical setups' },
                { id: 'advanced', title: 'Advanced', desc: '3 - 5 years, strict risk management, scaling size' },
                { id: 'professional', title: 'Professional / Prop', desc: '5+ years, full-time trader or prop firm funded' },
              ].map((tier) => (
                <div
                  key={tier.id}
                  onClick={() => setExperienceLevel(tier.id as any)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    experienceLevel === tier.id
                      ? 'border-blue-500 bg-blue-50 text-blue-900 shadow-sm'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <p className="font-bold text-sm">{tier.title}</p>
                  <p className="text-xs text-slate-500 mt-1">{tier.desc}</p>
                </div>
              ))}
            </div>
          </Card>
        )}

        {step === 3 && (
          <Card className="space-y-5">
            <h2 className="text-lg font-bold text-slate-900">Step 3: Markets Traded</h2>
            <p className="text-xs text-slate-500">Select which asset classes you trade regularly.</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { id: 'stocks', label: 'Equities / Stocks' },
                { id: 'options', label: 'Options & Spreads' },
                { id: 'futures', label: 'Futures & Commodities' },
                { id: 'crypto', label: 'Cryptocurrency' },
                { id: 'forex', label: 'Forex Currencies' },
                { id: 'investing', label: 'Long-term Investing' },
              ].map((m) => {
                const isSelected = marketsTraded.includes(m.id as MarketType);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => toggleMarket(m.id as MarketType)}
                    className={`p-3.5 rounded-xl border text-left text-xs font-bold transition-all ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50 text-blue-700 shadow-sm'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
          </Card>
        )}

        {step === 4 && (
          <Card className="space-y-5">
            <h2 className="text-lg font-bold text-slate-900">Step 4: Primary Trading Account</h2>
            <p className="text-xs text-slate-500">Add your first broker or trading account details.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Account Name"
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                placeholder="e.g. IBKR Margin Account"
              />
              <Input
                label="Broker / Platform"
                value={broker}
                onChange={(e) => setBroker(e.target.value)}
                placeholder="e.g. Interactive Brokers, Zerodha, Charles Schwab"
              />
              <Select
                label="Account Type"
                value={accountType}
                onChange={(e) => setAccountType(e.target.value as any)}
              >
                <option value="margin">Margin Account</option>
                <option value="cash">Cash Account</option>
                <option value="trading">Day Trading</option>
                <option value="prop_firm">Prop Firm Funded</option>
                <option value="investing">Long-term Investment</option>
                <option value="demo">Demo / Paper Trading</option>
              </Select>
              <Input
                label={`Initial Starting Capital (${baseCurrency})`}
                type="number"
                value={initialBalance}
                onChange={(e) => setInitialBalance(Number(e.target.value))}
              />
            </div>
          </Card>
        )}

        {step === 5 && (
          <Card className="space-y-5">
            <h2 className="text-lg font-bold text-slate-900">Step 5: Risk Parameters & Hard Stops</h2>
            <p className="text-xs text-slate-500">
              The risk engine will warn you whenever a planned trade breaches these rules.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Max Risk Per Trade (%)"
                type="number"
                step="0.25"
                value={riskPerTradePct}
                onChange={(e) => setRiskPerTradePct(Number(e.target.value))}
                helperText="Professional standard is 1.0% to 2.0% of equity"
              />
              <Input
                label={`Max Daily Loss Limit (${baseCurrency})`}
                type="number"
                value={maxDailyLoss}
                onChange={(e) => setMaxDailyLoss(Number(e.target.value))}
                helperText="Daily threshold to cease trading"
              />
              <Input
                label={`Max Weekly Loss Limit (${baseCurrency})`}
                type="number"
                value={maxWeeklyLoss}
                onChange={(e) => setMaxWeeklyLoss(Number(e.target.value))}
              />
              <Input
                label="Max Concurrent Open Positions"
                type="number"
                value={maxOpenPositions}
                onChange={(e) => setMaxOpenPositions(Number(e.target.value))}
              />
              <Input
                label="Max Daily Executions"
                type="number"
                value={maxDailyTrades}
                onChange={(e) => setMaxDailyTrades(Number(e.target.value))}
                helperText="Helps prevent overtrading after losses"
              />
            </div>
          </Card>
        )}

        {step === 6 && (
          <Card className="space-y-5">
            <h2 className="text-lg font-bold text-slate-900">Step 6: Performance & Discipline Goals</h2>
            <p className="text-xs text-slate-500">Select what you aim to achieve with Trader's Diary.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                'Improve discipline & avoid revenge trades',
                'Track exact net profitability after fees',
                'Analyze winning setups vs losing setups',
                'Enforce strict 1R - 2R risk management',
                'Improve consistency & avoid overtrading',
                'Daily trade journaling & self-reflection',
              ].map((g) => {
                const isSelected = selectedGoals.includes(g);
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => toggleGoal(g)}
                    className={`p-4 rounded-xl border text-left text-xs font-bold flex items-center justify-between transition-all ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50 text-blue-800 shadow-sm'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <span>{g}</span>
                    {isSelected && <CheckCircle2 className="h-4 w-4 text-blue-600" />}
                  </button>
                );
              })}
            </div>
          </Card>
        )}
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between pt-6 border-t border-slate-200">
        <Button
          variant="outline"
          disabled={step === 1}
          onClick={() => setStep(step - 1)}
          className="text-xs"
        >
          <ChevronLeft className="h-4 w-4 mr-1" /> Previous
        </Button>

        {step < 6 ? (
          <Button variant="primary" onClick={() => setStep(step + 1)} className="text-xs">
            Next Step <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        ) : (
          <Button variant="profit" onClick={handleFinish} className="text-xs font-bold px-6">
            Complete & Launch Diary <CheckCircle2 className="h-4 w-4 ml-1.5" />
          </Button>
        )}
      </div>
      </div>
    </div>
  );
};
