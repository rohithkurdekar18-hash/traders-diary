import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Plus,
  Download,
  BookOpen,
  Calendar,
  LayoutGrid,
  Table as TableIcon,
  TrendingUp,
  TrendingDown,
  Clock,
  ArrowRight,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import Papa from 'papaparse';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { TradeDetailsModal } from './TradeDetailsModal';
import { useTradeStore } from '../../store/tradeStore';
import { Trade } from '../../types/database.types';
import { formatCurrency, formatPercent } from '../../lib/utils';

export const JournalPage: React.FC = () => {
  const navigate = useNavigate();
  const { trades, deleteTrade, getFilteredTrades } = useTradeStore();

  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // View Mode: 'cards' (visual & easy) vs 'table' (compact rows)
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  // Simple 1-click filter
  const [quickFilter, setQuickFilter] = useState<'all' | 'wins' | 'losses' | 'open'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  const allTrades = getFilteredTrades();

  // Filtered trades
  const filteredTrades = useMemo(() => {
    return allTrades.filter((t) => {
      const isWin = (t.net_pnl || 0) > 0.01;
      const isLoss = (t.net_pnl || 0) < -0.01;
      const isOpen = t.status === 'open' && (t.exit_price === undefined || t.exit_price === null);

      if (quickFilter === 'wins' && !isWin) return false;
      if (quickFilter === 'losses' && !isLoss) return false;
      if (quickFilter === 'open' && !isOpen) return false;

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesSym = t.symbol.toLowerCase().includes(query);
        const matchesNotes = t.notes?.toLowerCase().includes(query);
        if (!matchesSym && !matchesNotes) return false;
      }

      return true;
    });
  }, [allTrades, quickFilter, searchQuery]);

  // Overall simple KPIs
  const closedTrades = trades.filter((t) => t.status === 'closed' || (t.exit_price !== undefined && t.exit_price !== null));
  const totalNetPnl = closedTrades.reduce((sum, t) => sum + (t.net_pnl || 0), 0);
  const winningTradesCount = closedTrades.filter((t) => (t.net_pnl || 0) > 0).length;
  const losingTradesCount = closedTrades.filter((t) => (t.net_pnl || 0) < 0).length;
  const openTradesCount = trades.filter((t) => t.status === 'open' && (t.exit_price === undefined || t.exit_price === null)).length;
  const winRate = closedTrades.length > 0 ? ((winningTradesCount / closedTrades.length) * 100).toFixed(0) : '0';

  // Paginated trades
  const totalPages = Math.ceil(filteredTrades.length / pageSize) || 1;
  const paginatedTrades = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredTrades.slice(start, start + pageSize);
  }, [filteredTrades, currentPage, pageSize]);

  const handleExportCsv = () => {
    const exportData = trades.map((t) => ({
      Symbol: t.symbol,
      Buy_or_Sell: t.direction === 'long' ? 'Buy' : 'Short',
      Date: t.entry_date,
      Buy_Price: t.entry_price,
      Sell_Price: t.exit_price || 'Still Open',
      Quantity: t.quantity,
      Profit_or_Loss: t.net_pnl,
      Notes: t.notes || '',
    }));

    const csv = Papa.unparse(exportData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `trades_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* 1. Header with Big Friendly Title & Add Trade Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
            📖 Trade Journal
          </h1>
          <p className="text-xs text-slate-600">
            A simple, clear record of what you traded and whether you made or lost money
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCsv}
            className="text-xs bg-white text-slate-700 border-slate-300 shadow-sm hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5 mr-1" /> Export CSV
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/add-trade')}
            className="text-xs font-bold shadow-md shadow-orange-500/20 bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white"
          >
            <Plus className="h-4 w-4 mr-1" /> + Add Trade
          </Button>
        </div>
      </div>

      {/* 2. Top 3 Clean Scoreboard Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total Money Made or Lost */}
        <div
          className={`p-5 rounded-2xl border shadow-sm flex items-center justify-between transition-all ${
            totalNetPnl >= 0
              ? 'bg-emerald-50/90 border-emerald-200 text-emerald-950'
              : 'bg-red-50/90 border-red-200 text-red-950'
          }`}
        >
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
              TOTAL PROFIT / LOSS
            </span>
            <p
              className={`text-2xl font-extrabold font-mono mt-0.5 ${
                totalNetPnl >= 0 ? 'text-emerald-700' : 'text-red-700'
              }`}
            >
              {formatCurrency(totalNetPnl)}
            </p>
            <span className="text-xs font-medium text-slate-600 mt-0.5 block">
              {totalNetPnl >= 0 ? '🟢 Overall in Profit' : '🔴 Overall in Loss'}
            </span>
          </div>
          <div
            className={`p-3 rounded-xl ${
              totalNetPnl >= 0 ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
            }`}
          >
            {totalNetPnl >= 0 ? <TrendingUp className="h-6 w-6" /> : <TrendingDown className="h-6 w-6" />}
          </div>
        </div>

        {/* Winning Trades & Win Rate */}
        <div className="p-5 rounded-2xl bg-white/90 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
              WINNING TRADES
            </span>
            <p className="text-2xl font-extrabold font-mono text-emerald-600 mt-0.5">
              {winningTradesCount} Wins
            </p>
            <span className="text-xs font-medium text-slate-600 mt-0.5 block">
              {winRate}% Success Rate ({closedTrades.length} closed trades)
            </span>
          </div>
          <div className="p-3 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
            <span className="text-lg font-bold">🏆</span>
          </div>
        </div>

        {/* Losing Trades & Open Trades */}
        <div className="p-5 rounded-2xl bg-white/90 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
              LOSSES & ACTIVE
            </span>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-2xl font-extrabold font-mono text-red-600">
                {losingTradesCount}
              </span>
              <span className="text-xs text-slate-500">Losses</span>
              <span className="text-slate-300">•</span>
              <span className="text-lg font-bold font-mono text-blue-600">
                {openTradesCount}
              </span>
              <span className="text-xs text-slate-500">Open</span>
            </div>
            <span className="text-xs font-medium text-slate-600 mt-0.5 block">
              {openTradesCount > 0 ? `${openTradesCount} trade(s) still open` : 'All trades closed'}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-orange-50 text-orange-600 border border-orange-100">
            <Clock className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* 3. Easy Filter Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-2.5 rounded-2xl bg-white/90 border border-slate-200 shadow-sm">
        {/* Simple 1-Click Filter Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => {
              setQuickFilter('all');
              setCurrentPage(1);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              quickFilter === 'all'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            All Trades ({allTrades.length})
          </button>

          <button
            onClick={() => {
              setQuickFilter('wins');
              setCurrentPage(1);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              quickFilter === 'wins'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-emerald-700 hover:bg-emerald-50'
            }`}
          >
            <span>🟢 Wins</span>
            <span className="px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 text-[10px]">
              {winningTradesCount}
            </span>
          </button>

          <button
            onClick={() => {
              setQuickFilter('losses');
              setCurrentPage(1);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              quickFilter === 'losses'
                ? 'bg-red-600 text-white shadow-sm'
                : 'text-red-700 hover:bg-red-50'
            }`}
          >
            <span>🔴 Losses</span>
            <span className="px-1.5 py-0.2 rounded-full bg-red-100 text-red-800 text-[10px]">
              {losingTradesCount}
            </span>
          </button>

          <button
            onClick={() => {
              setQuickFilter('open');
              setCurrentPage(1);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              quickFilter === 'open'
                ? 'bg-orange-500 text-white shadow-sm'
                : 'text-orange-700 hover:bg-orange-50'
            }`}
          >
            <span>⏳ Open ({openTradesCount})</span>
          </button>
        </div>

        {/* Search Bar & View Mode Toggle */}
        <div className="flex items-center gap-2">
          <div className="relative w-full sm:w-52">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search symbol..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white"
            />
          </div>

          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 shrink-0">
            <button
              onClick={() => setViewMode('cards')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'cards' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Cards View"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'table' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Table View"
            >
              <TableIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 4. Trades Content */}
      {paginatedTrades.length === 0 ? (
        <Card className="p-8 border-slate-200 bg-white/90 shadow-sm">
          <EmptyState
            icon={BookOpen}
            title="No trades found"
            description={
              searchQuery
                ? `No trade matching "${searchQuery}". Clear your search to see all trades.`
                : "You don't have any trades matching this filter."
            }
            actionLabel="Add a Trade"
            onAction={() => navigate('/add-trade')}
          />
        </Card>
      ) : viewMode === 'cards' ? (
        /* VISUAL FRIENDLY CARDS (Simple, clean, beautiful) */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {paginatedTrades.map((trade) => {
            const isClosed = trade.status === 'closed' || (trade.exit_price !== undefined && trade.exit_price !== null);
            const isProfitable = (trade.net_pnl || 0) >= 0;

            return (
              <div
                key={trade.id}
                onClick={() => {
                  setSelectedTrade(trade);
                  setIsModalOpen(true);
                }}
                className={`p-5 rounded-2xl border transition-all cursor-pointer hover:shadow-md hover:scale-[1.008] bg-white flex flex-col justify-between space-y-3.5 ${
                  !isClosed
                    ? 'border-blue-300 shadow-blue-500/5'
                    : isProfitable
                    ? 'border-emerald-200 shadow-emerald-500/5'
                    : 'border-red-200 shadow-red-500/5'
                }`}
              >
                {/* Symbol & Profit */}
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xl font-extrabold text-slate-900">
                        {trade.symbol}
                      </span>
                      <Badge
                        variant={trade.direction === 'long' ? 'profit' : 'loss'}
                        size="sm"
                        className="font-bold uppercase text-[10px]"
                      >
                        {trade.direction === 'long' ? 'BUY ▲' : 'SHORT ▼'}
                      </Badge>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase">
                        {trade.market}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                      <Calendar className="h-3 w-3 text-slate-400" />
                      {new Date(trade.entry_date).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </p>
                  </div>

                  {/* Outcome */}
                  <div className="text-right">
                    {!isClosed ? (
                      <span className="px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 font-bold text-xs">
                        ⏳ Open Trade
                      </span>
                    ) : (
                      <div>
                        <span
                          className={`text-xl font-extrabold font-mono block ${
                            isProfitable ? 'text-emerald-600' : 'text-red-600'
                          }`}
                        >
                          {formatCurrency(trade.net_pnl)}
                        </span>
                        <span
                          className={`text-xs font-mono font-bold ${
                            isProfitable ? 'text-emerald-600' : 'text-red-600'
                          }`}
                        >
                          {formatPercent(trade.pnl_percentage)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Plain-English Price Bar */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs flex items-center justify-between text-slate-700">
                  <div>
                    <span className="text-slate-400 text-[10px] block font-semibold">BUY PRICE</span>
                    <span className="font-mono font-bold text-slate-900 text-sm">
                      ${trade.entry_price.toFixed(2)}
                    </span>
                  </div>

                  <ArrowRight className="h-4 w-4 text-slate-300" />

                  <div>
                    <span className="text-slate-400 text-[10px] block font-semibold">SELL PRICE</span>
                    <span className="font-mono font-bold text-slate-900 text-sm">
                      {trade.exit_price ? `$${trade.exit_price.toFixed(2)}` : 'Holding'}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-400 text-[10px] block font-semibold">SHARES / UNITS</span>
                    <span className="font-mono font-bold text-slate-900 text-sm">
                      {trade.quantity}
                    </span>
                  </div>
                </div>

                {/* Notes Snippet */}
                {trade.notes && (
                  <p className="text-xs text-slate-600 italic bg-blue-50/50 p-2 rounded-lg border border-blue-100/60 line-clamp-2">
                    "{trade.notes}"
                  </p>
                )}

                {/* Footer link */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-400 text-[11px]">
                    Click to view full trade & lessons
                  </span>
                  <span className="text-blue-600 font-semibold flex items-center gap-1 hover:underline">
                    View Details <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* SIMPLE CLEAN TABLE */
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse text-xs text-slate-800">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-4">Trade</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4 text-right">Bought At</th>
                <th className="py-3 px-4 text-right">Sold At</th>
                <th className="py-3 px-4 text-right">Shares</th>
                <th className="py-3 px-4 text-right">Profit / Loss</th>
                <th className="py-3 px-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedTrades.map((t) => {
                const isProfitable = (t.net_pnl || 0) >= 0;
                return (
                  <tr
                    key={t.id}
                    onClick={() => {
                      setSelectedTrade(t);
                      setIsModalOpen(true);
                    }}
                    className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4 font-bold text-slate-900 text-sm">
                      {t.symbol}
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {new Date(t.entry_date).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4">
                      <Badge
                        variant={t.direction === 'long' ? 'profit' : 'loss'}
                        size="sm"
                        className="font-bold uppercase"
                      >
                        {t.direction === 'long' ? 'Buy' : 'Short'}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-slate-900 font-semibold">
                      ${t.entry_price.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-slate-900 font-semibold">
                      {t.exit_price ? `$${t.exit_price.toFixed(2)}` : 'Open'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-slate-600">{t.quantity}</td>
                    <td
                      className={`py-3 px-4 text-right font-mono font-bold text-sm ${
                        isProfitable ? 'text-emerald-600' : 'text-red-600'
                      }`}
                    >
                      {formatCurrency(t.net_pnl)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span className="text-blue-600 font-semibold hover:underline">View</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* 5. Pagination */}
      {filteredTrades.length > pageSize && (
        <div className="flex items-center justify-between p-3 rounded-2xl bg-white border border-slate-200 text-xs text-slate-500 shadow-sm">
          <span>
            Showing {paginatedTrades.length} of {filteredTrades.length} trades
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="h-8 px-2.5"
            >
              <ChevronLeft className="h-4 w-4 mr-1" /> Prev
            </Button>
            <span className="font-semibold text-slate-700 px-2">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="h-8 px-2.5"
            >
              Next <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
      )}

      {/* Trade Details Modal */}
      <TradeDetailsModal
        trade={selectedTrade}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onEdit={() => navigate('/add-trade')}
      />
    </div>
  );
};
