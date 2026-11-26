import React, { useState } from 'react';
import {
  PieChart,
  Plus,
  TrendingUp,
  DollarSign,
  Briefcase,
  Trash2,
  Edit2,
} from 'lucide-react';
import { Card, CardTitle, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { usePortfolioStore } from '../../store/portfolioStore';
import { useAccountStore } from '../../store/accountStore';
import { formatCurrency, formatPercent } from '../../lib/utils';

export const PortfolioTrackerPage: React.FC = () => {
  const { holdings, addHolding, updateHoldingPrice, deleteHolding } = usePortfolioStore();
  const { accounts } = useAccountStore();
  const [isModalOpen, setIsModalOpen] = useState(false);

  // New Holding Form
  const [symbol, setSymbol] = useState('');
  const [name, setName] = useState('');
  const [assetClass, setAssetClass] = useState<'stocks' | 'etf' | 'crypto' | 'bond'>('stocks');
  const [sector, setSector] = useState('Technology');
  const [quantity, setQuantity] = useState<number | ''>(10);
  const [avgPrice, setAvgPrice] = useState<number | ''>(150);
  const [currentPrice, setCurrentPrice] = useState<number | ''>(165);
  const [thesis, setThesis] = useState('');

  // Total Portfolio metrics
  const totalInvested = holdings.reduce((sum, h) => sum + h.invested_amount, 0);
  const totalValuation = holdings.reduce((sum, h) => sum + h.current_valuation, 0);
  const totalUnrealizedPnl = totalValuation - totalInvested;
  const portfolioReturnPct = totalInvested > 0 ? (totalUnrealizedPnl / totalInvested) * 100 : 0;
  const totalDividends = holdings.reduce((sum, h) => sum + (h.total_dividends || 0), 0);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!symbol || !quantity || !avgPrice || !currentPrice) return;

    addHolding({
      account_id: accounts[0]?.id || 'acc_ibkr_01',
      symbol: symbol.toUpperCase(),
      name,
      asset_class: assetClass,
      sector,
      quantity: Number(quantity),
      average_buy_price: Number(avgPrice),
      current_price: Number(currentPrice),
      realized_pnl: 0,
      total_dividends: 0,
      investment_thesis: thesis,
    });

    setIsModalOpen(false);
    setSymbol('');
    setName('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            Long-Term Portfolio Tracker
          </h1>
          <p className="text-xs text-slate-400">
            Segregated long-term holdings, compounding assets, and capital allocations
          </p>
        </div>

        <Button variant="primary" size="sm" onClick={() => setIsModalOpen(true)} className="text-xs font-semibold">
          <Plus className="h-3.5 w-3.5 mr-1" /> Add Asset Holding
        </Button>
      </div>

      {/* Portfolio Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 space-y-1.5 border-slate-800 bg-slate-900/90">
          <span className="text-[11px] font-semibold text-slate-400">PORTFOLIO VALUATION</span>
          <p className="text-xl font-bold font-mono text-white tracking-tight">
            {formatCurrency(totalValuation)}
          </p>
          <p className="text-[10px] text-slate-500">Current market value</p>
        </Card>

        <Card className="p-4 space-y-1.5 border-slate-800 bg-slate-900/90">
          <span className="text-[11px] font-semibold text-slate-400">TOTAL INVESTED</span>
          <p className="text-xl font-bold font-mono text-slate-300 tracking-tight">
            {formatCurrency(totalInvested)}
          </p>
          <p className="text-[10px] text-slate-500">Principal capital cost</p>
        </Card>

        <Card className="p-4 space-y-1.5 border-slate-800 bg-slate-900/90">
          <span className="text-[11px] font-semibold text-slate-400">UNREALIZED RETURN</span>
          <div className="flex items-baseline justify-between">
            <span
              className={`text-xl font-bold font-mono tracking-tight ${
                totalUnrealizedPnl >= 0 ? 'text-profit' : 'text-loss'
              }`}
            >
              {formatCurrency(totalUnrealizedPnl)}
            </span>
            <span
              className={`text-xs font-mono font-semibold ${
                totalUnrealizedPnl >= 0 ? 'text-profit' : 'text-loss'
              }`}
            >
              {formatPercent(portfolioReturnPct)}
            </span>
          </div>
          <p className="text-[10px] text-slate-500">Paper gain / loss</p>
        </Card>

        <Card className="p-4 space-y-1.5 border-slate-800 bg-slate-900/90">
          <span className="text-[11px] font-semibold text-slate-400">DIVIDENDS EARNED</span>
          <p className="text-xl font-bold font-mono text-emerald-400 tracking-tight">
            {formatCurrency(totalDividends)}
          </p>
          <p className="text-[10px] text-slate-500">Cash distribution received</p>
        </Card>
      </div>

      {/* Holdings Table */}
      <Card className="p-0 border-slate-800 bg-slate-900/90 overflow-hidden">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <CardTitle>Asset Holdings</CardTitle>
          <span className="text-xs text-slate-400">{holdings.length} Positions</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/40 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">Symbol</th>
                <th className="py-3 px-4">Asset Class</th>
                <th className="py-3 px-4">Sector</th>
                <th className="py-3 px-4 text-right">Shares / Qty</th>
                <th className="py-3 px-4 text-right">Avg Cost</th>
                <th className="py-3 px-4 text-right">Market Price</th>
                <th className="py-3 px-4 text-right">Valuation</th>
                <th className="py-3 px-4 text-right">Unrealized P&L</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {holdings.map((h) => {
                const isProfitable = h.unrealized_pnl >= 0;
                return (
                  <tr key={h.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-white">{h.symbol}</p>
                      <p className="text-[11px] text-slate-400 truncate max-w-[140px]">{h.name}</p>
                    </td>
                    <td className="py-3.5 px-4 uppercase text-[11px] text-slate-400">
                      <Badge variant="outline" size="sm">
                        {h.asset_class}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 text-xs">{h.sector || 'General'}</td>
                    <td className="py-3.5 px-4 text-right font-mono text-slate-200">{h.quantity}</td>
                    <td className="py-3.5 px-4 text-right font-mono text-slate-400">
                      ${h.average_buy_price.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-white font-semibold">
                      ${h.current_price.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-slate-200">
                      {formatCurrency(h.current_valuation)}
                    </td>
                    <td
                      className={`py-3.5 px-4 text-right font-mono font-bold ${
                        isProfitable ? 'text-profit' : 'text-loss'
                      }`}
                    >
                      {formatCurrency(h.unrealized_pnl)}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={() => deleteHolding(h.id)}
                        className="text-slate-500 hover:text-loss transition-colors p-1"
                        title="Remove holding"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Add Holding Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add Asset Holding"
        description="Add a stock, ETF, or crypto position to your long-term compounding portfolio"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Symbol / Ticker"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value.toUpperCase())}
              placeholder="e.g. MSFT"
              required
            />
            <Input
              label="Company / Asset Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Microsoft"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Asset Class"
              value={assetClass}
              onChange={(e) => setAssetClass(e.target.value as any)}
            >
              <option value="stocks">Equities / Stock</option>
              <option value="etf">Index / ETF</option>
              <option value="crypto">Cryptocurrency</option>
              <option value="bond">Bonds / Fixed Income</option>
            </Select>
            <Input
              label="Sector / Category"
              value={sector}
              onChange={(e) => setSector(e.target.value)}
              placeholder="Technology, Energy, Finance"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <Input
              label="Quantity"
              type="number"
              step="any"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              required
            />
            <Input
              label="Average Cost ($)"
              type="number"
              step="any"
              value={avgPrice}
              onChange={(e) => setAvgPrice(Number(e.target.value))}
              required
            />
            <Input
              label="Current Price ($)"
              type="number"
              step="any"
              value={currentPrice}
              onChange={(e) => setCurrentPrice(Number(e.target.value))}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Investment Thesis</label>
            <textarea
              rows={2}
              value={thesis}
              onChange={(e) => setThesis(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-xs text-slate-100"
              placeholder="Why are you allocating capital to this long term?"
            />
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-800">
            <Button type="submit" variant="primary" size="sm">
              Add to Portfolio
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
