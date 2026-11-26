import { describe, it, expect } from 'vitest';
import {
  calculateTradePnl,
  calculatePositionSizing,
  calculatePortfolioKpis,
  calculateHoldingMetrics,
} from '../financialEngine';
import { Trade } from '../../../types/database.types';

describe('Financial Calculation Engine', () => {
  describe('Long Trade Calculations', () => {
    it('calculates long trade profit, charges, return percentage, and R-multiple correctly', () => {
      // Entry: 100, Exit: 120, Qty: 50, Multiplier: 1, StopLoss: 90, Target: 130, Brokerage: 10, Other: 5
      // Gross PnL: (120 - 100) * 50 = 1000
      // Charges: 15
      // Net PnL: 1000 - 15 = 985
      // Entry Notional: 100 * 50 = 5000
      // Return %: (985 / 5000) * 100 = 19.7%
      // Initial Risk: (100 - 90) * 50 = 500
      // Planned RR: (130 - 100) / (100 - 90) = 30 / 10 = 3.00
      // Actual R-multiple: 985 / 500 = 1.97
      const result = calculateTradePnl({
        direction: 'long',
        market: 'stocks',
        entryPrice: 100,
        exitPrice: 120,
        quantity: 50,
        contractMultiplier: 1,
        stopLoss: 90,
        targetPrice: 130,
        brokerageFee: 10,
        otherCharges: 5,
      });

      expect(result.entryNotional).toBe(5000);
      expect(result.exitNotional).toBe(6000);
      expect(result.grossPnl).toBe(1000);
      expect(result.totalCharges).toBe(15);
      expect(result.netPnl).toBe(985);
      expect(result.pnlPercentage).toBe(19.7);
      expect(result.initialRiskAmount).toBe(500);
      expect(result.potentialRewardAmount).toBe(1500);
      expect(result.plannedRR).toBe(3);
      expect(result.actualRMultiple).toBe(1.97);
      expect(result.isWin).toBe(true);
      expect(result.isLoss).toBe(false);
    });

    it('calculates long trade loss correctly', () => {
      const result = calculateTradePnl({
        direction: 'long',
        market: 'stocks',
        entryPrice: 100,
        exitPrice: 90,
        quantity: 10,
        contractMultiplier: 1,
        stopLoss: 90,
        brokerageFee: 5,
        otherCharges: 0,
      });

      expect(result.grossPnl).toBe(-100);
      expect(result.totalCharges).toBe(5);
      expect(result.netPnl).toBe(-105);
      expect(result.isWin).toBe(false);
      expect(result.isLoss).toBe(true);
    });
  });

  describe('Short Trade Calculations', () => {
    it('calculates short trade profit with futures multiplier', () => {
      // Short contract: Entry: 5000, Exit: 4950, Qty: 2 contracts, Multiplier: 50
      // Gross PnL: (5000 - 4950) * 2 * 50 = 50 * 100 = 5000
      // Fees: 20
      // Net PnL: 5000 - 20 = 4980
      const result = calculateTradePnl({
        direction: 'short',
        market: 'futures',
        entryPrice: 5000,
        exitPrice: 4950,
        quantity: 2,
        contractMultiplier: 50,
        stopLoss: 5050,
        targetPrice: 4900,
        brokerageFee: 20,
      });

      expect(result.entryNotional).toBe(500000);
      expect(result.grossPnl).toBe(5000);
      expect(result.netPnl).toBe(4980);
      expect(result.initialRiskAmount).toBe(5000);
      expect(result.potentialRewardAmount).toBe(10000);
      expect(result.plannedRR).toBe(2);
      expect(result.actualRMultiple).toBe(1);
      expect(result.isWin).toBe(true);
    });
  });

  describe('Position Sizing Calculator', () => {
    it('calculates units according to capital, risk %, entry and stop loss', () => {
      // Capital: 100,000, Risk: 1%, Risk Amount: 1,000
      // Entry: 200, Stop Loss: 190 => Risk per unit: 10
      // Units: 1000 / 10 = 100 units
      const result = calculatePositionSizing({
        accountCapital: 100000,
        riskPercentage: 1,
        entryPrice: 200,
        stopLossPrice: 190,
        contractMultiplier: 1,
      });

      expect(result.riskAmount).toBe(1000);
      expect(result.riskPerUnit).toBe(10);
      expect(result.positionSize).toBe(100);
      expect(result.totalInvestment).toBe(20000);
      expect(result.warning).toBeUndefined();
    });

    it('warns when total position value exceeds available capital', () => {
      // Capital: 10,000, Risk: 5% => Risk Amount: 500
      // Entry: 100, Stop Loss: 99 => Risk per unit: 1
      // Units: 500. Total Investment: 50,000 > 10,000 capital
      const result = calculatePositionSizing({
        accountCapital: 10000,
        riskPercentage: 5,
        entryPrice: 100,
        stopLossPrice: 99,
      });

      expect(result.positionSize).toBe(500);
      expect(result.totalInvestment).toBe(50000);
      expect(result.warning).toBeDefined();
    });
  });

  describe('Portfolio KPI Aggregation', () => {
    it('calculates win rate, profit factor, drawdown, and expectancy accurately', () => {
      const mockTrades: Partial<Trade>[] = [
        {
          id: '1',
          status: 'closed',
          entry_date: '2026-01-01T10:00:00Z',
          exit_date: '2026-01-01T11:00:00Z',
          net_pnl: 500,
          brokerage_fee: 10,
          other_charges: 0,
          actual_r_multiple: 2.0,
          symbol: 'AAPL',
        },
        {
          id: '2',
          status: 'closed',
          entry_date: '2026-01-02T10:00:00Z',
          exit_date: '2026-01-02T11:00:00Z',
          net_pnl: -200,
          brokerage_fee: 10,
          other_charges: 0,
          actual_r_multiple: -1.0,
          symbol: 'TSLA',
        },
        {
          id: '3',
          status: 'closed',
          entry_date: '2026-01-03T10:00:00Z',
          exit_date: '2026-01-03T11:00:00Z',
          net_pnl: 300,
          brokerage_fee: 10,
          other_charges: 0,
          actual_r_multiple: 1.5,
          symbol: 'NVDA',
        },
        {
          id: '4',
          status: 'open', // Should NOT affect win rate or closed calculations
          entry_date: '2026-01-04T10:00:00Z',
          net_pnl: 0,
          brokerage_fee: 5,
          other_charges: 0,
          symbol: 'AMD',
        },
      ];

      const kpis = calculatePortfolioKpis(mockTrades as Trade[], 10000);

      expect(kpis.totalTrades).toBe(4);
      expect(kpis.closedTrades).toBe(3);
      expect(kpis.openTrades).toBe(1);
      expect(kpis.winningTrades).toBe(2);
      expect(kpis.losingTrades).toBe(1);
      // Win Rate: 2 / 3 = 66.67%
      expect(kpis.winRate).toBe(66.67);
      // Total Net PnL: 500 - 200 + 300 = 600
      expect(kpis.totalNetPnl).toBe(600);
      // Profit Factor: 800 (wins) / 200 (losses) = 4.0
      expect(kpis.profitFactor).toBe(4.0);
      // Expectancy: 600 / 3 = 200
      expect(kpis.expectancy).toBe(200);
      // Max consecutive wins: 1, then loss, then 1 => 1
      expect(kpis.consecutiveWinsMax).toBe(1);
      expect(kpis.equityCurve.length).toBe(4); // initial + 3 closed trades
    });
  });

  describe('Long Term Holdings Calculation', () => {
    it('calculates unrealized gain and return % correctly', () => {
      // 10 shares @ 150 = 1500 invested, current price: 200 = 2000 valuation, 50 dividend
      // Unrealized: 500, Return %: (500 + 50) / 1500 * 100 = 36.67%
      const result = calculateHoldingMetrics(10, 150, 200, 50);

      expect(result.investedAmount).toBe(1500);
      expect(result.currentValuation).toBe(2000);
      expect(result.unrealizedPnl).toBe(500);
      expect(result.returnPercentage).toBe(36.67);
    });
  });
});
