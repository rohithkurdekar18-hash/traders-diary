import Decimal from 'decimal.js';
import {
  TradeCalculationInput,
  TradeCalculationResult,
  PortfolioKpis,
  PositionSizingInput,
  PositionSizingResult,
} from '../../types/calculations.types';
import { Trade } from '../../types/database.types';

// Set Decimal precision for financial calculations
Decimal.set({ precision: 28, rounding: Decimal.ROUND_HALF_UP });

/**
 * Calculates single trade P&L, risk/reward, notional, charges, and actual R-multiple.
 */
export function calculateTradePnl(input: TradeCalculationInput): TradeCalculationResult {
  const entryPrice = new Decimal(input.entryPrice || 0);
  const exitPrice = input.exitPrice !== undefined && input.exitPrice !== null ? new Decimal(input.exitPrice) : null;
  const quantity = new Decimal(input.quantity || 0);
  const multiplier = new Decimal(input.contractMultiplier || 1);
  const brokerage = new Decimal(input.brokerageFee || 0);
  const otherCharges = new Decimal(input.otherCharges || 0);
  const totalChargesDec = brokerage.plus(otherCharges);

  // Entry notional value = entryPrice * quantity * multiplier
  const entryNotionalDec = entryPrice.times(quantity).times(multiplier);

  // Risk Amount = |entryPrice - stopLoss| * quantity * multiplier
  let initialRiskAmountDec = new Decimal(0);
  if (input.stopLoss !== undefined && input.stopLoss !== null && input.stopLoss > 0) {
    const sl = new Decimal(input.stopLoss);
    initialRiskAmountDec = entryPrice.minus(sl).abs().times(quantity).times(multiplier);
  }

  // Potential Reward = |targetPrice - entryPrice| * quantity * multiplier
  let potentialRewardAmountDec = new Decimal(0);
  if (input.targetPrice !== undefined && input.targetPrice !== null && input.targetPrice > 0) {
    const target = new Decimal(input.targetPrice);
    potentialRewardAmountDec = target.minus(entryPrice).abs().times(quantity).times(multiplier);
  }

  // Planned Risk/Reward Ratio = Potential Reward / Initial Risk
  let plannedRR = 0;
  if (!initialRiskAmountDec.isZero()) {
    plannedRR = Number(potentialRewardAmountDec.dividedBy(initialRiskAmountDec).toFixed(2));
  }

  // If exit price is not provided, this is an open position
  if (exitPrice === null) {
    return {
      entryNotional: Number(entryNotionalDec.toFixed(2)),
      grossPnl: 0,
      totalCharges: Number(totalChargesDec.toFixed(2)),
      netPnl: Number(new Decimal(0).minus(totalChargesDec).toFixed(2)),
      pnlPercentage: 0,
      initialRiskAmount: Number(initialRiskAmountDec.toFixed(2)),
      potentialRewardAmount: Number(potentialRewardAmountDec.toFixed(2)),
      plannedRR,
      isWin: false,
      isLoss: false,
      isBreakeven: false,
    };
  }

  // Exit Notional = exitPrice * quantity * multiplier
  const exitNotionalDec = exitPrice.times(quantity).times(multiplier);

  // Gross P&L:
  // Long: (Exit - Entry) * Quantity * Multiplier
  // Short: (Entry - Exit) * Quantity * Multiplier
  let grossPnlDec = new Decimal(0);
  if (input.direction === 'long') {
    grossPnlDec = exitPrice.minus(entryPrice).times(quantity).times(multiplier);
  } else {
    grossPnlDec = entryPrice.minus(exitPrice).times(quantity).times(multiplier);
  }

  // Net P&L = Gross P&L - Total Charges
  const netPnlDec = grossPnlDec.minus(totalChargesDec);

  // Return % = (Net P&L / Entry Notional) * 100
  let pnlPercentageDec = new Decimal(0);
  if (!entryNotionalDec.isZero()) {
    pnlPercentageDec = netPnlDec.dividedBy(entryNotionalDec).times(100);
  }

  // Actual R-Multiple = Net P&L / Initial Risk Amount
  let actualRMultiple: number | undefined = undefined;
  if (!initialRiskAmountDec.isZero()) {
    actualRMultiple = Number(netPnlDec.dividedBy(initialRiskAmountDec).toFixed(2));
  }

  const netPnlNumber = Number(netPnlDec.toFixed(2));
  const isWin = netPnlNumber > 0.01;
  const isLoss = netPnlNumber < -0.01;
  const isBreakeven = !isWin && !isLoss;

  return {
    entryNotional: Number(entryNotionalDec.toFixed(2)),
    exitNotional: Number(exitNotionalDec.toFixed(2)),
    grossPnl: Number(grossPnlDec.toFixed(2)),
    totalCharges: Number(totalChargesDec.toFixed(2)),
    netPnl: netPnlNumber,
    pnlPercentage: Number(pnlPercentageDec.toFixed(2)),
    initialRiskAmount: Number(initialRiskAmountDec.toFixed(2)),
    potentialRewardAmount: Number(potentialRewardAmountDec.toFixed(2)),
    plannedRR,
    actualRMultiple,
    isWin,
    isLoss,
    isBreakeven,
  };
}

/**
 * Position Sizing Calculator based on risk parameters
 */
export function calculatePositionSizing(input: PositionSizingInput): PositionSizingResult {
  const capital = new Decimal(input.accountCapital || 0);
  const riskPct = new Decimal(input.riskPercentage || 0);
  const entry = new Decimal(input.entryPrice || 0);
  const stopLoss = new Decimal(input.stopLossPrice || 0);
  const multiplier = new Decimal(input.contractMultiplier || 1);

  if (capital.lte(0) || riskPct.lte(0) || entry.lte(0) || stopLoss.lte(0)) {
    return {
      riskAmount: 0,
      riskPerUnit: 0,
      positionSize: 0,
      totalInvestment: 0,
    };
  }

  // Risk Amount = Capital * (riskPct / 100)
  const riskAmountDec = capital.times(riskPct.dividedBy(100));

  // Risk per unit = |Entry - StopLoss| * multiplier
  const riskPerUnitDec = entry.minus(stopLoss).abs().times(multiplier);

  if (riskPerUnitDec.lte(0)) {
    return {
      riskAmount: Number(riskAmountDec.toFixed(2)),
      riskPerUnit: 0,
      positionSize: 0,
      totalInvestment: 0,
      warning: 'Stop loss must not equal entry price.',
    };
  }

  // Position Size = Risk Amount / Risk Per Unit
  const rawUnits = riskAmountDec.dividedBy(riskPerUnitDec);
  // Round down to whole integer for standard shares/contracts, or 4 decimals for crypto
  const positionSize = Math.floor(rawUnits.toNumber());

  const totalInvestmentDec = entry.times(positionSize).times(multiplier);

  let warning: string | undefined = undefined;
  if (totalInvestmentDec.gt(capital)) {
    warning = `Position investment (${totalInvestmentDec.toFixed(2)}) exceeds available capital (${capital.toFixed(2)}). Consider using margin or reducing risk.`;
  }

  return {
    riskAmount: Number(riskAmountDec.toFixed(2)),
    riskPerUnit: Number(riskPerUnitDec.toFixed(2)),
    positionSize,
    totalInvestment: Number(totalInvestmentDec.toFixed(2)),
    warning,
  };
}

/**
 * Calculates comprehensive portfolio KPIs, win rate, expectancy, max drawdown, and equity curve.
 */
export function calculatePortfolioKpis(trades: Trade[], initialCapital: number = 10000): PortfolioKpis {
  const totalTrades = trades.length;
  const closedTradesList = trades.filter((t) => t.status === 'closed' || (t.exit_price !== undefined && t.exit_price !== null));
  const openTrades = trades.filter((t) => t.status === 'open' && (t.exit_price === undefined || t.exit_price === null)).length;
  const closedTrades = closedTradesList.length;

  if (closedTrades === 0) {
    return {
      totalTrades,
      closedTrades: 0,
      openTrades,
      winningTrades: 0,
      losingTrades: 0,
      breakevenTrades: 0,
      winRate: 0,
      lossRate: 0,
      profitFactor: 0,
      expectancy: 0,
      grossProfit: 0,
      grossLoss: 0,
      totalCharges: 0,
      totalNetPnl: 0,
      averageWinningTrade: 0,
      averageLosingTrade: 0,
      winLossRatio: 0,
      maxDrawdown: 0,
      maxDrawdownPct: 0,
      recoveryFactor: 0,
      averageRMultiple: 0,
      consecutiveWinsMax: 0,
      consecutiveLossesMax: 0,
      equityCurve: [{ date: 'Start', equity: initialCapital, netPnl: 0 }],
    };
  }

  // Sort closed trades chronologically by exit_date or entry_date
  const sortedTrades = [...closedTradesList].sort((a, b) => {
    const timeA = new Date(a.exit_date || a.entry_date).getTime();
    const timeB = new Date(b.exit_date || b.entry_date).getTime();
    return timeA - timeB;
  });

  let winningCount = 0;
  let losingCount = 0;
  let breakevenCount = 0;

  let grossProfitDec = new Decimal(0);
  let grossLossDec = new Decimal(0);
  let totalChargesDec = new Decimal(0);
  let totalNetPnlDec = new Decimal(0);
  let totalRMultipleDec = new Decimal(0);
  let rMultipleCount = 0;

  let currentConsecutiveWins = 0;
  let maxConsecutiveWins = 0;
  let currentConsecutiveLosses = 0;
  let maxConsecutiveLosses = 0;

  // Running equity curve
  let currentEquityDec = new Decimal(initialCapital);
  let peakEquityDec = new Decimal(initialCapital);
  let maxDrawdownDec = new Decimal(0);
  let maxDrawdownPctDec = new Decimal(0);

  const equityCurve: Array<{ date: string; equity: number; netPnl: number; tradeSymbol?: string }> = [
    { date: 'Initial', equity: initialCapital, netPnl: 0 },
  ];

  for (const trade of sortedTrades) {
    const netPnl = new Decimal(trade.net_pnl || 0);
    const charges = new Decimal(trade.brokerage_fee || 0).plus(trade.other_charges || 0);

    totalChargesDec = totalChargesDec.plus(charges);
    totalNetPnlDec = totalNetPnlDec.plus(netPnl);

    if (trade.actual_r_multiple !== undefined && trade.actual_r_multiple !== null) {
      totalRMultipleDec = totalRMultipleDec.plus(trade.actual_r_multiple);
      rMultipleCount++;
    }

    if (netPnl.gt(0.01)) {
      winningCount++;
      grossProfitDec = grossProfitDec.plus(netPnl);
      currentConsecutiveWins++;
      currentConsecutiveLosses = 0;
      if (currentConsecutiveWins > maxConsecutiveWins) {
        maxConsecutiveWins = currentConsecutiveWins;
      }
    } else if (netPnl.lt(-0.01)) {
      losingCount++;
      grossLossDec = grossLossDec.plus(netPnl.abs());
      currentConsecutiveLosses++;
      currentConsecutiveWins = 0;
      if (currentConsecutiveLosses > maxConsecutiveLosses) {
        maxConsecutiveLosses = currentConsecutiveLosses;
      }
    } else {
      breakevenCount++;
      currentConsecutiveWins = 0;
      currentConsecutiveLosses = 0;
    }

    // Equity curve step
    currentEquityDec = currentEquityDec.plus(netPnl);

    if (currentEquityDec.gt(peakEquityDec)) {
      peakEquityDec = currentEquityDec;
    }

    const currentDrawdownDec = peakEquityDec.minus(currentEquityDec);
    if (currentDrawdownDec.gt(maxDrawdownDec)) {
      maxDrawdownDec = currentDrawdownDec;
      if (!peakEquityDec.isZero()) {
        maxDrawdownPctDec = currentDrawdownDec.dividedBy(peakEquityDec).times(100);
      }
    }

    const displayDate = trade.exit_date ? new Date(trade.exit_date).toLocaleDateString() : new Date(trade.entry_date).toLocaleDateString();
    equityCurve.push({
      date: displayDate,
      equity: Number(currentEquityDec.toFixed(2)),
      netPnl: Number(netPnl.toFixed(2)),
      tradeSymbol: trade.symbol,
    });
  }

  // Win rate %
  const winRate = Number(new Decimal(winningCount).dividedBy(closedTrades).times(100).toFixed(2));
  const lossRate = Number(new Decimal(losingCount).dividedBy(closedTrades).times(100).toFixed(2));

  // Profit Factor = Gross Profit / Gross Loss (if Gross Loss == 0, if Gross Profit > 0 return Infinity/999.99)
  let profitFactor = 0;
  if (!grossLossDec.isZero()) {
    profitFactor = Number(grossProfitDec.dividedBy(grossLossDec).toFixed(2));
  } else if (!grossProfitDec.isZero()) {
    profitFactor = 99.99;
  }

  // Expectancy = Total Net PnL / Closed Trades
  const expectancy = Number(totalNetPnlDec.dividedBy(closedTrades).toFixed(2));

  // Average Win = Gross Profit / Winning Trades
  const averageWinningTrade = winningCount > 0 ? Number(grossProfitDec.dividedBy(winningCount).toFixed(2)) : 0;

  // Average Loss = Gross Loss / Losing Trades
  const averageLosingTrade = losingCount > 0 ? Number(grossLossDec.dividedBy(losingCount).toFixed(2)) : 0;

  // Win/Loss Ratio = Avg Win / Avg Loss
  let winLossRatio = 0;
  if (averageLosingTrade > 0) {
    winLossRatio = Number(new Decimal(averageWinningTrade).dividedBy(averageLosingTrade).toFixed(2));
  }

  // Recovery factor = Total Net Profit / Max Drawdown
  let recoveryFactor = 0;
  if (!maxDrawdownDec.isZero() && totalNetPnlDec.gt(0)) {
    recoveryFactor = Number(totalNetPnlDec.dividedBy(maxDrawdownDec).toFixed(2));
  }

  // Average R-Multiple
  const averageRMultiple = rMultipleCount > 0 ? Number(totalRMultipleDec.dividedBy(rMultipleCount).toFixed(2)) : 0;

  return {
    totalTrades,
    closedTrades,
    openTrades,
    winningTrades: winningCount,
    losingTrades: losingCount,
    breakevenTrades: breakevenCount,
    winRate,
    lossRate,
    profitFactor,
    expectancy,
    grossProfit: Number(grossProfitDec.toFixed(2)),
    grossLoss: Number(grossLossDec.toFixed(2)),
    totalCharges: Number(totalChargesDec.toFixed(2)),
    totalNetPnl: Number(totalNetPnlDec.toFixed(2)),
    averageWinningTrade,
    averageLosingTrade,
    winLossRatio,
    maxDrawdown: Number(maxDrawdownDec.toFixed(2)),
    maxDrawdownPct: Number(maxDrawdownPctDec.toFixed(2)),
    recoveryFactor,
    averageRMultiple,
    consecutiveWinsMax: maxConsecutiveWins,
    consecutiveLossesMax: maxConsecutiveLosses,
    equityCurve,
  };
}

/**
 * Calculates long-term investment holding metrics
 */
export function calculateHoldingMetrics(quantity: number, avgPrice: number, currentPrice: number, totalDividends: number = 0) {
  const qtyDec = new Decimal(quantity || 0);
  const avgPriceDec = new Decimal(avgPrice || 0);
  const currPriceDec = new Decimal(currentPrice || 0);
  const divDec = new Decimal(totalDividends || 0);

  const investedAmountDec = qtyDec.times(avgPriceDec);
  const currentValuationDec = qtyDec.times(currPriceDec);
  const unrealizedPnlDec = currentValuationDec.minus(investedAmountDec);

  let returnPctDec = new Decimal(0);
  if (!investedAmountDec.isZero()) {
    returnPctDec = unrealizedPnlDec.plus(divDec).dividedBy(investedAmountDec).times(100);
  }

  return {
    investedAmount: Number(investedAmountDec.toFixed(2)),
    currentValuation: Number(currentValuationDec.toFixed(2)),
    unrealizedPnl: Number(unrealizedPnlDec.toFixed(2)),
    returnPercentage: Number(returnPctDec.toFixed(2)),
  };
}
