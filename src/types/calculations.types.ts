export type MarketType =
  | 'indian_stocks'
  | 'indian_options'
  | 'indian_futures'
  | 'indian_commodities'
  | 'crypto'
  | 'forex'
  | 'stocks'
  | 'options'
  | 'futures'
  | 'commodities'
  | 'investing';
export type TradingStyle = 'scalping' | 'intraday' | 'swing' | 'positional' | 'long_term';
export type TradeDirection = 'long' | 'short';
export type TradeStatus = 'open' | 'closed' | 'cancelled' | 'breakeven';
export type MarketCondition = 'trending_up' | 'trending_down' | 'ranging' | 'volatile' | 'consolidation';

export interface TradeCalculationInput {
  direction: TradeDirection;
  market: MarketType;
  entryPrice: number;
  exitPrice?: number;
  quantity: number;
  contractMultiplier?: number;
  stopLoss?: number;
  targetPrice?: number;
  brokerageFee?: number;
  otherCharges?: number;
}

export interface TradeCalculationResult {
  entryNotional: number;
  exitNotional?: number;
  grossPnl: number;
  totalCharges: number;
  netPnl: number;
  pnlPercentage: number;
  initialRiskAmount: number;
  potentialRewardAmount: number;
  plannedRR: number;
  actualRMultiple?: number;
  isWin: boolean;
  isLoss: boolean;
  isBreakeven: boolean;
}

export interface PortfolioKpis {
  totalTrades: number;
  closedTrades: number;
  openTrades: number;
  winningTrades: number;
  losingTrades: number;
  breakevenTrades: number;
  winRate: number; // percentage
  lossRate: number; // percentage
  profitFactor: number;
  expectancy: number; // avg net pnl per trade
  grossProfit: number;
  grossLoss: number;
  totalCharges: number;
  totalNetPnl: number;
  averageWinningTrade: number;
  averageLosingTrade: number;
  winLossRatio: number; // avg win / avg loss
  maxDrawdown: number; // absolute currency
  maxDrawdownPct: number; // percentage
  recoveryFactor: number;
  averageRMultiple: number;
  consecutiveWinsMax: number;
  consecutiveLossesMax: number;
  equityCurve: Array<{ date: string; equity: number; netPnl: number; tradeSymbol?: string }>;
}

export interface PositionSizingInput {
  accountCapital: number;
  riskPercentage: number; // e.g. 1%
  entryPrice: number;
  stopLossPrice: number;
  contractMultiplier?: number;
}

export interface PositionSizingResult {
  riskAmount: number;
  riskPerUnit: number;
  positionSize: number;
  totalInvestment: number;
  warning?: string;
}
