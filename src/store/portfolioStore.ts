import { create } from 'zustand';
import { PortfolioHolding } from '../types/database.types';
import { calculateHoldingMetrics } from '../lib/calculations/financialEngine';
import { scheduleExcelSync, STORAGE_KEYS } from '../lib/excelDb';

interface PortfolioState {
  holdings: PortfolioHolding[];
  reloadFromStorage: () => void;
  addHolding: (data: Omit<PortfolioHolding, 'id' | 'user_id' | 'invested_amount' | 'current_valuation' | 'unrealized_pnl' | 'created_at' | 'updated_at'>) => void;
  updateHoldingPrice: (id: string, newPrice: number) => void;
  deleteHolding: (id: string) => void;
}

const SEED_HOLDINGS: PortfolioHolding[] = [
  {
    id: 'hld_01',
    user_id: 'usr_default_demo_01',
    account_id: 'acc_ibkr_01',
    symbol: 'MSFT',
    name: 'Microsoft Corp',
    asset_class: 'stocks',
    sector: 'Technology',
    quantity: 40,
    average_buy_price: 380.00,
    current_price: 425.50,
    invested_amount: 15200.00,
    current_valuation: 17020.00,
    unrealized_pnl: 1820.00,
    realized_pnl: 0,
    total_dividends: 120.00,
    investment_thesis: 'Enterprise AI moat and Azure cloud market expansion',
    target_allocation_pct: 25,
    created_at: '2025-11-01T10:00:00Z',
    updated_at: new Date().toISOString(),
  },
  {
    id: 'hld_02',
    user_id: 'usr_default_demo_01',
    account_id: 'acc_ibkr_01',
    symbol: 'VOO',
    name: 'Vanguard S&P 500 ETF',
    asset_class: 'etf',
    sector: 'Broad Market',
    quantity: 60,
    average_buy_price: 490.00,
    current_price: 545.00,
    invested_amount: 29400.00,
    current_valuation: 32700.00,
    unrealized_pnl: 3300.00,
    realized_pnl: 0,
    total_dividends: 340.00,
    investment_thesis: 'Core index compounding',
    target_allocation_pct: 45,
    created_at: '2025-10-15T10:00:00Z',
    updated_at: new Date().toISOString(),
  },
];

export const usePortfolioStore = create<PortfolioState>((set, get) => {
  const saved = localStorage.getItem(STORAGE_KEYS.HOLDINGS);
  if (!saved) localStorage.setItem(STORAGE_KEYS.HOLDINGS, JSON.stringify(SEED_HOLDINGS));

  return {
    holdings: saved ? JSON.parse(saved) : SEED_HOLDINGS,

    reloadFromStorage: () => {
      const s = localStorage.getItem(STORAGE_KEYS.HOLDINGS);
      set({ holdings: s ? JSON.parse(s) : SEED_HOLDINGS });
    },

    addHolding: (data) => {
      const metrics = calculateHoldingMetrics(data.quantity, data.average_buy_price, data.current_price, data.total_dividends);
      const newHolding: PortfolioHolding = {
        id: 'hld_' + Date.now(),
        user_id: 'usr_default_demo_01',
        ...data,
        invested_amount: metrics.investedAmount,
        current_valuation: metrics.currentValuation,
        unrealized_pnl: metrics.unrealizedPnl,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      const updated = [...get().holdings, newHolding];
      localStorage.setItem(STORAGE_KEYS.HOLDINGS, JSON.stringify(updated));
      set({ holdings: updated });
      scheduleExcelSync();
    },

    updateHoldingPrice: (id, newPrice) => {
      const updated = get().holdings.map((h) => {
        if (h.id !== id) return h;
        const metrics = calculateHoldingMetrics(h.quantity, h.average_buy_price, newPrice, h.total_dividends);
        return {
          ...h,
          current_price: newPrice,
          invested_amount: metrics.investedAmount,
          current_valuation: metrics.currentValuation,
          unrealized_pnl: metrics.unrealizedPnl,
          updated_at: new Date().toISOString(),
        };
      });
      localStorage.setItem(STORAGE_KEYS.HOLDINGS, JSON.stringify(updated));
      set({ holdings: updated });
      scheduleExcelSync();
    },

    deleteHolding: (id) => {
      const updated = get().holdings.filter((h) => h.id !== id);
      localStorage.setItem(STORAGE_KEYS.HOLDINGS, JSON.stringify(updated));
      set({ holdings: updated });
      scheduleExcelSync();
    },
  };
});
