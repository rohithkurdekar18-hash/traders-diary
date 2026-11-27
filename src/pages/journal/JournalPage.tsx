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
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
} from 'lucide-react';
import Papa from 'papaparse';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { TradeDetailsModal } from './TradeDetailsModal';
import { useTradeStore } from '../../store/tradeStore';
import { Trade } from '../../types/database.types';
import { formatCurrency, formatPercent } from '../../lib/utils';

export const JournalPage: React.FC = () => {
  const navigate = useNavigate();
  const { trades, filters, setFilters, getFilteredTrades } = useTradeStore();

  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // View Mode: 'cards' (visual & ultra easy) vs 'table' (compact spreadsheet)
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  // Quick 1-click Filter: 'all' | 'wins' | 'losses' | 'open'
  const [quickFilter, setQuickFilter] = useState<'all' | 'wins' | 'losses' | 'open'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  // Base filtered trades from store
  const allFilteredTrades = getFilteredTrades();

  // Apply easy quick filter & search
  const easyFilteredTrades = useMemo(() => {
    return allFilteredTrades.filter((t) => {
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
        const matchesSetup = t.setup?.toLowerCase().includes(query);
        if (!matchesSym && !matchesNotes && !matchesSetup) return false;
      }

      return true;
    });
  }, [allFilteredTrades, quickFilter, searchQuery]);

  // Total KPIs for the quick top banner
  const closedTrades = trades.filter((t) => t.status === 'closed' || (t.exit_price !== undefined && t.exit_price !== null));
  const totalNetPnl = closedTrades.reduce((sum, t) => sum + (t.net_pnl || 0), 0);
  const winningTradesCount = closedTrades.filter((t) => (t.net_pnl || 0) > 0).length;
  const losingTradesCount = closedTrades.filter((t) => (t.net_pnl || 0) < 0).length;
  const openTradesCount = trades.filter((t) => t.status === 'open' && (t.exit_price === undefined || t.exit_price === null)).length;
  const winRate = closedTrades.length > 0 ? ((winningTradesCount / closedTrades.length) * 100).toFixed(0) : '0';

  // Paginated items
  const totalPages = Math.ceil(easyFilteredTrades.length / pageSize) || 1;
  const paginatedTrades = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return easyFilteredTrades.slice(start, start + pageSize);
  }, [easyFilteredTrades, currentPage, pageSize]);

  const handleExportCsv = () => {
    const exportData = trades.map((t) => ({
      Trade_Number: t.trade_number,
      Symbol: t.symbol,
      Market: t.market,
      Direction: t.direction,
      Date: t.entry_date,
      Entry_Price: t.entry_price,
      Exit_Price: t.exit_price || 'Open',
      Quantity: t.quantity,
      Net_Profit_Loss: t.net_pnl,
      Status: t.status,
      Notes: t.notes || '',
    }));

    const csv = Papa.unparse(exportData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `trades_export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* 1. Header with Quick Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            📖 Trade Journal
          </h1>
          <p className="text-xs text-slate-300">
            A simple, organized record of your trades, profits, and lessons learned
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button variant="outline" size="sm" onClick={handleExportCsv} className="text-xs bg-slate-900/80 border-slate-700">
            <Download className="h-3.5 w-3.5 mr-1" /> Export CSV
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/add-trade')}
            className="text-xs font-bold shadow-lg shadow-blue-500/25 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500"
          >
            <Plus className="h-4 w-4 mr-1" /> + Add New Trade
          </Button>
        </div>
      </div>

      {/* 2. Top Summary Scoreboard (Instant clarity) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total Money Result */}
        <div
          className={`p-4 rounded-2xl border transition-all ${
            totalNetPnl >= 0
              ? 'bg-green-950/30 border-green-700/50 shadow-lg shadow-green-500/5'
              : 'bg-red-950/30 border-red-700/50 shadow-lg shadow-red-500/5'
          }`}
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
            TOTAL NET PROFIT / LOSS
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span
              className={`text-2xl font-extrabold font-mono tracking-tight ${
                totalNetPnl >= 0 ? 'text-profit' : 'text-loss'
              }`}
            >
              {formatCurrency(totalNetPnl)}
            </span>
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">
            {totalNetPnl >= 0 ? '🟢 You are in overall profit' : '🔴 You are in overall loss'}
          </span>
        </div>

        {/* Win Rate */}
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-md">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
            WIN RATE
          </span>
          <p className="text-2xl font-extrabold font-mono text-emerald-400 mt-1">
            {winRate}%
          </p>
          <span className="text-[11px] text-slate-400 mt-1 block">
            {winningTradesCount} winning out of {closedTrades.length} closed
          </span>
        </div>

        {/* Total Winning Trades */}
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-md">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 block">
            WINNING TRADES
          </span>
          <p className="text-2xl font-extrabold font-mono text-white mt-1">
            {winningTradesCount} Trades
          </p>
          <span className="text-[11px] text-emerald-400/90 mt-1 block">
            Profits booked successfully
          </span>
        </div>

        {/* Total Losing Trades & Open Trades */}
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-md">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
            LOSSES & ACTIVE
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-extrabold font-mono text-loss">
              {losingTradesCount}
            </span>
            <span className="text-xs text-slate-400 font-medium">Losses</span>
            <span className="text-slate-600">•</span>
            <span className="text-sm font-bold font-mono text-blue-400">
              {openTradesCount}
            </span>
            <span className="text-xs text-slate-400 font-medium">Open</span>
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">
            {openTradesCount > 0 ? `${openTradesCount} active positions right now` : 'No active trades'}
          </span>
        </div>
      </div>

      {/* 3. Easy Filter Tabs & View Toggle */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-3 rounded-2xl bg-slate-900/80 border border-slate-800">
        {/* Simple 1-click Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => {
              setQuickFilter('all');
              setCurrentPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              quickFilter === 'all'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            All Trades ({allFilteredTrades.length})
          </button>

          <button
            onClick={() => {
              setQuickFilter('wins');
              setCurrentPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              quickFilter === 'wins'
                ? 'bg-green-600 text-white shadow-md shadow-green-500/20'
                : 'text-slate-400 hover:text-green-400 hover:bg-slate-800'
            }`}
          >
            <span>🏆 Wins</span>
            <span className="px-1.5 py-0.2 rounded-full bg-slate-950/40 text-[10px]">
              {winningTradesCount}
            </span>
          </button>

          <button
            onClick={() => {
              setQuickFilter('losses');
              setCurrentPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              quickFilter === 'losses'
                ? 'bg-red-600 text-white shadow-md shadow-red-500/20'
                : 'text-slate-400 hover:text-red-400 hover:bg-slate-800'
            }`}
          >
            <span>🔻 Losses</span>
            <span className="px-1.5 py-0.2 rounded-full bg-slate-950/40 text-[10px]">
              {losingTradesCount}
            </span>
          </button>

          <button
            onClick={() => {
              setQuickFilter('open');
              setCurrentPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              quickFilter === 'open'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                : 'text-slate-400 hover:text-indigo-400 hover:bg-slate-800'
            }`}
          >
            <span>⏳ Open ({openTradesCount})</span>
          </button>
        </div>

        {/* Search Bar & View Mode Toggle */}
        <div className="flex items-center gap-2.5">
          <div className="relative w-full sm:w-56">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search symbol or note..."
              className="w-full bg-slate-950/90 border border-slate-700/80 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-primary"
            />
          </div>

          {/* Card vs Table View Toggle */}
          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 shrink-0">
            <button
              onClick={() => setViewMode('cards')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'cards' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Friendly Card View"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'table' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Compact Table View"
            >
              <TableIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 4. Main Trades Content */}
      {paginatedTrades.length === 0 ? (
        <Card className="p-8 border-slate-800 bg-slate-900/90">
          <EmptyState
            icon={BookOpen}
            title="No trades found"
            description={
              searchQuery
                ? `No trades matched "${searchQuery}". Clear your search to see all trades.`
                : "You don't have any trades matching this filter yet."
            }
            actionLabel="Add a Trade"
            onAction={() => navigate('/add-trade')}
          />
        </Card>
      ) : viewMode === 'cards' ? (
        /* VISUAL FRIENDLY CARD VIEW (Super easy to understand) */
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
                className={`p-5 rounded-2xl border transition-all cursor-pointer hover:scale-[1.01] hover:shadow-xl flex flex-col justify-between space-y-4 ${
                  !isClosed
                    ? 'bg-slate-900/90 border-blue-900/60 hover:border-blue-500 shadow-blue-500/5'
                    : isProfitable
                    ? 'bg-slate-900/90 border-green-900/50 hover:border-green-500/80 shadow-green-500/5'
                    : 'bg-slate-900/90 border-red-900/50 hover:border-red-500/80 shadow-red-500/5'
                }`}
              >
                {/* Card Top: Symbol & Profit Amount */}
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xl font-extrabold text-white tracking-tight">
                        {trade.symbol}
                      </span>
                      <Badge
                        variant={trade.direction === 'long' ? 'profit' : 'loss'}
                        size="sm"
                        className="font-bold uppercase text-[10px]"
                      >
                        {trade.direction === 'long' ? 'BUY ▲' : 'SHORT ▼'}
                      </Badge>
                      <Badge variant="outline" size="sm" className="uppercase text-[10px]">
                        {trade.market}
                      </Badge>
                    </div>

                    <p className="text-xs text-slate-400 flex items-center gap-1.5">
                      <Calendar className="h-3 w-3 text-slate-500" />
                      {new Date(trade.entry_date).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </p>
                  </div>

                  {/* Outcome Pill */}
                  <div className="text-right">
                    {!isClosed ? (
                      <span className="px-3 py-1 rounded-xl bg-blue-950/60 border border-blue-700/60 text-blue-300 font-bold text-xs">
                        ⏳ OPEN POSITION
                      </span>
                    ) : (
                      <div>
                        <span
                          className={`text-xl font-extrabold font-mono tracking-tight block ${
                            isProfitable ? 'text-profit' : 'text-loss'
                          }`}
                        >
                          {formatCurrency(trade.net_pnl)}
                        </span>
                        <span
                          className={`text-xs font-mono font-semibold ${
                            isProfitable ? 'text-profit' : 'text-loss'
                          }`}
                        >
                          {formatPercent(trade.pnl_percentage)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Plain-English Price Bar */}
                <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80 text-xs flex items-center justify-between">
                  <div>
                    <span className="text-slate-400 text-[10px] block font-semibold">ENTRY PRICE</span>
                    <span className="font-mono font-bold text-slate-100 text-sm">
                      ${trade.entry_price.toFixed(2)}
                    </span>
                  </div>

                  <ArrowRight className="h-4 w-4 text-slate-600" />

                  <div>
                    <span className="text-slate-400 text-[10px] block font-semibold">EXIT PRICE</span>
                    <span className="font-mono font-bold text-slate-100 text-sm">
                      {trade.exit_price ? `$${trade.exit_price.toFixed(2)}` : 'Still holding'}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-400 text-[10px] block font-semibold">QUANTITY</span>
                    <span className="font-mono font-bold text-slate-300 text-sm">
                      {trade.quantity}
                    </span>
                  </div>

                  {trade.actual_r_multiple !== undefined && (
                    <div className="pl-2 border-l border-slate-800 text-right">
                      <span className="text-slate-400 text-[10px] block font-semibold">R-RETURN</span>
                      <span className="font-mono font-bold text-emerald-400 text-sm">
                        {trade.actual_r_multiple > 0 ? '+' : ''}
                        {trade.actual_r_multiple}R
                      </span>
                    </div>
                  )}
                </div>

                {/* Notes Snippet */}
                {trade.notes && (
                  <p className="text-xs text-slate-300 line-clamp-2 italic bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/60 leading-relaxed">
                    "{trade.notes}"
                  </p>
                )}

                {/* Card Footer: Setup & Action */}
                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <span className="text-slate-400 text-[11px] truncate max-w-[200px]">
                    {trade.setup ? `🎯 Setup: ${trade.setup}` : `Trade #${trade.trade_number}`}
                  </span>

                  <span className="text-blue-400 font-semibold flex items-center gap-1 hover:underline">
                    View Details & Lessons <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* CLEAN TABLE VIEW (For users who prefer compact rows) */
        <Card className="p-0 border-slate-800 bg-slate-900/90 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/50 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-3 px-4">Trade</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Side</th>
                  <th className="py-3 px-4 text-right">Entry Price</th>
                  <th className="py-3 px-4 text-right">Exit Price</th>
                  <th className="py-3 px-4 text-right">Shares/Qty</th>
                  <th className="py-3 px-4 text-right">Result (P&L)</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {paginatedTrades.map((t) => {
                  const isProfitable = (t.net_pnl || 0) >= 0;
                  const isClosed = t.status === 'closed' || (t.exit_price !== undefined && t.exit_price !== null);

                  return (
                    <tr
                      key={t.id}
                      onClick={() => {
                        setSelectedTrade(t);
                        setIsModalOpen(true);
                      }}
                      className="hover:bg-slate-800/40 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-4">
                        <span className="font-bold text-white text-sm">{t.symbol}</span>
                        <span className="text-[10px] text-slate-400 block uppercase">{t.market}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-300">
                        {new Date(t.entry_date).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          variant={t.direction === 'long' ? 'profit' : 'loss'}
                          size="sm"
                          className="font-bold uppercase"
                        >
                          {t.direction === 'long' ? 'BUY ▲' : 'SHORT ▼'}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-slate-200">
                        ${t.entry_price.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-slate-200">
                        {t.exit_price ? `$${t.exit_price.toFixed(2)}` : '—'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-slate-400">{t.quantity}</td>
                      <td
                        className={`py-3 px-4 text-right font-mono font-bold text-sm ${
                          isProfitable ? 'text-profit' : 'text-loss'
                        }`}
                      >
                        {formatCurrency(t.net_pnl)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <Badge
                          variant={!isClosed ? 'info' : isProfitable ? 'profit' : 'loss'}
                          size="sm"
                          className="uppercase"
                        >
                          {t.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <span className="text-blue-400 font-semibold hover:underline">View</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* 5. Pagination Bar */}
      {easyFilteredTrades.length > pageSize && (
        <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-900/80 border border-slate-800 text-xs text-slate-400">
          <span>
            Showing {paginatedTrades.length} of {easyFilteredTrades.length} trades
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
            <span className="font-semibold text-slate-200 px-2">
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

      {/* 6. Easy Trade Details Modal */}
      <TradeDetailsModal
        trade={selectedTrade}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onEdit={(trade) => {
          navigate('/add-trade');
        }}
      />
    </div>
  );
};
