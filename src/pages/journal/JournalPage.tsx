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
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
} from 'lucide-react';
import Papa from 'papaparse';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Select } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { TradeDetailsModal } from './TradeDetailsModal';
import { useTradeStore } from '../../store/tradeStore';
import { Trade } from '../../types/database.types';
import { formatCurrency, formatPercent, formatPrice, getMarketLabel, getTradeCurrency } from '../../lib/utils';

export const JournalPage: React.FC = () => {
  const navigate = useNavigate();
  const { trades, filters, setFilters, resetFilters, getFilteredTrades } = useTradeStore();

  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // View Mode: 'cards' (visual & easy) vs 'table' (compact spreadsheet)
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // Quick 1-click Filter: 'all' | 'wins' | 'losses' | 'open'
  const [quickFilter, setQuickFilter] = useState<'all' | 'wins' | 'losses' | 'open'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Sorting
  const [sortField, setSortField] = useState<keyof Trade>('entry_date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  const allTrades = getFilteredTrades();

  // Filtered & sorted trades
  const processedTrades = useMemo(() => {
    const filtered = allTrades.filter((t) => {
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

    return [...filtered].sort((a, b) => {
      const valA = a[sortField];
      const valB = b[sortField];

      if (valA === undefined || valA === null) return 1;
      if (valB === undefined || valB === null) return -1;

      if (sortField === 'entry_date' || sortField === 'exit_date') {
        const timeA = new Date(valA as string).getTime();
        const timeB = new Date(valB as string).getTime();
        return sortDirection === 'asc' ? timeA - timeB : timeB - timeA;
      }

      if (typeof valA === 'number' && typeof valB === 'number') {
        return sortDirection === 'asc' ? valA - valB : valB - valA;
      }

      return sortDirection === 'asc'
        ? String(valA).localeCompare(String(valB))
        : String(valB).localeCompare(String(valA));
    });
  }, [allTrades, quickFilter, searchQuery, sortField, sortDirection]);

  // Overall simple KPIs
  const closedTrades = trades.filter((t) => t.status === 'closed' || (t.exit_price !== undefined && t.exit_price !== null));
  const totalNetPnl = closedTrades.reduce((sum, t) => sum + (t.net_pnl || 0), 0);
  const winningTradesCount = closedTrades.filter((t) => (t.net_pnl || 0) > 0).length;
  const losingTradesCount = closedTrades.filter((t) => (t.net_pnl || 0) < 0).length;
  const openTradesCount = trades.filter((t) => t.status === 'open' && (t.exit_price === undefined || t.exit_price === null)).length;
  const winRate = closedTrades.length > 0 ? ((winningTradesCount / closedTrades.length) * 100).toFixed(0) : '0';

  // Paginated trades
  const totalPages = Math.ceil(processedTrades.length / pageSize) || 1;
  const paginatedTrades = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return processedTrades.slice(start, start + pageSize);
  }, [processedTrades, currentPage, pageSize]);

  const handleSort = (field: keyof Trade) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const handleExportCsv = () => {
    const exportData = processedTrades.map((t) => ({
      Trade_ID: t.trade_number,
      Symbol: t.symbol,
      Market: t.market,
      Direction: t.direction,
      Status: t.status,
      Entry_Date: t.entry_date,
      Exit_Date: t.exit_date || '',
      Entry_Price: t.entry_price,
      Exit_Price: t.exit_price || '',
      Quantity: t.quantity,
      Gross_PNL: t.gross_pnl,
      Brokerage: t.brokerage_fee,
      Net_PNL: t.net_pnl,
      Return_Pct: t.pnl_percentage,
      R_Multiple: t.actual_r_multiple || '',
      Notes: t.notes || '',
    }));

    const csv = Papa.unparse(exportData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `traders_diary_export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
            📖 Trade Journal
          </h1>
          <p className="text-xs text-slate-600">
            A clear record of your trades, profits, risk multiples, and lessons learned
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCsv}
            className="text-xs"
          >
            <Download className="h-3.5 w-3.5 mr-1" /> Export CSV
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/add-trade')}
            className="text-xs font-bold shadow-md shadow-orange-500/20 bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white"
          >
            <Plus className="h-4 w-4 mr-1" /> Add Trade
          </Button>
        </div>
      </div>

      {/* 2. Top Scoreboard */}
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
              {winRate}% Success Rate ({closedTrades.length} closed)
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

      {/* 3. Filter Tabs, Search & More Filters Toggle */}
      <div className="space-y-3 p-3 rounded-2xl bg-white/90 border border-slate-200 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* 1-Click Filter Buttons */}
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

          {/* Search, More Filters & View Mode Toggle */}
          <div className="flex items-center gap-2">
            <div className="relative w-full sm:w-48">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search symbol or setup..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              className={`h-8 text-xs ${showAdvancedFilters ? 'border-blue-500 text-blue-600 bg-blue-50' : ''}`}
              title="More Filters"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 mr-1" /> Filters
            </Button>

            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 shrink-0">
              <button
                onClick={() => setViewMode('cards')}
                className={`p-1.5 rounded-lg transition-colors ${
                  viewMode === 'cards' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
                title="Visual Cards View"
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg transition-colors ${
                  viewMode === 'table' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
                title="Compact Table View"
              >
                <TableIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Collapsible Extra Filters */}
        {showAdvancedFilters && (
          <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-4 gap-3">
            <Select
              value={filters.dateRange}
              onChange={(e) => setFilters({ dateRange: e.target.value as any })}
              className="text-xs h-9"
            >
              <option value="all">All Dates</option>
              <option value="today">Today</option>
              <option value="yesterday">Yesterday</option>
              <option value="this_week">This Week</option>
              <option value="this_month">This Month</option>
              <option value="prev_month">Previous Month</option>
              <option value="this_year">This Year</option>
            </Select>

            <Select
              value={filters.market || 'all'}
              onChange={(e) => setFilters({ market: e.target.value as any })}
              className="text-xs h-9"
            >
              <option value="all">All Markets</option>
              <optgroup label="Indian Market (INR ₹)">
                <option value="indian_stocks">Indian Stocks (NSE/BSE)</option>
                <option value="indian_options">Indian Options (F&O)</option>
                <option value="indian_futures">Indian Futures</option>
                <option value="indian_commodities">MCX Commodities</option>
              </optgroup>
              <optgroup label="Crypto & Forex (USD $)">
                <option value="crypto">Crypto</option>
                <option value="forex">Forex Pairs</option>
              </optgroup>
              <optgroup label="Global Markets (USD $)">
                <option value="stocks">Global Stocks</option>
                <option value="options">Global Options</option>
                <option value="futures">Global Futures</option>
                <option value="commodities">Global Commodities</option>
              </optgroup>
            </Select>

            <Select
              value={filters.direction || 'all'}
              onChange={(e) => setFilters({ direction: e.target.value as any })}
              className="text-xs h-9"
            >
              <option value="all">All Directions</option>
              <option value="long">Long Only</option>
              <option value="short">Short Only</option>
            </Select>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                resetFilters();
                setQuickFilter('all');
                setSearchQuery('');
              }}
              className="text-xs h-9"
            >
              Reset All Filters
            </Button>
          </div>
        )}
      </div>

      {/* 4. Trades Content */}
      {paginatedTrades.length === 0 ? (
        <Card className="p-8">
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
        /* VISUAL FRIENDLY CARDS */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {paginatedTrades.map((trade) => {
            const isClosed = trade.status === 'closed' || (trade.exit_price !== undefined && trade.exit_price !== null);
            const isProfitable = (trade.net_pnl || 0) >= 0;
            const tradeCurrency = getTradeCurrency(trade);

            return (
              <div
                key={trade.id}
                onClick={() => {
                  setSelectedTrade(trade);
                  setIsModalOpen(true);
                }}
                className={`p-5 rounded-2xl border transition-all cursor-pointer hover:shadow-md hover:scale-[1.008] bg-white/95 flex flex-col justify-between space-y-3.5 ${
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
                    <div className="flex items-center gap-2 flex-wrap">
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
                      <Badge variant="outline" size="sm" className="uppercase text-[10px]">
                        {getMarketLabel(trade.market)}
                      </Badge>
                      <Badge variant={tradeCurrency === 'INR' ? 'warning' : 'info'} size="sm" className="text-[10px] font-mono">
                        {tradeCurrency}
                      </Badge>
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
                          {formatCurrency(trade.net_pnl, tradeCurrency)}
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
                    <span className="text-slate-400 text-[10px] block font-semibold">ENTRY PRICE</span>
                    <span className="font-mono font-bold text-slate-900 text-sm">
                      {formatPrice(trade.entry_price, tradeCurrency)}
                    </span>
                  </div>

                  <ArrowRight className="h-4 w-4 text-slate-300" />

                  <div>
                    <span className="text-slate-400 text-[10px] block font-semibold">EXIT PRICE</span>
                    <span className="font-mono font-bold text-slate-900 text-sm">
                      {trade.exit_price !== undefined && trade.exit_price !== null
                        ? formatPrice(trade.exit_price, tradeCurrency)
                        : 'Holding'}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-400 text-[10px] block font-semibold">QUANTITY</span>
                    <span className="font-mono font-bold text-slate-900 text-sm">
                      {trade.quantity}
                    </span>
                  </div>

                  {trade.actual_r_multiple !== undefined && (
                    <div className="pl-2 border-l border-slate-200 text-right">
                      <span className="text-slate-400 text-[10px] block font-semibold">R-RETURN</span>
                      <span className="font-mono font-bold text-blue-600 text-sm">
                        {trade.actual_r_multiple > 0 ? '+' : ''}
                        {trade.actual_r_multiple.toFixed(2)}R
                      </span>
                    </div>
                  )}
                </div>

                {/* Notes Snippet */}
                {trade.notes && (
                  <p className="text-xs text-slate-600 italic bg-blue-50/50 p-2 rounded-lg border border-blue-100/60 line-clamp-2">
                    "{trade.notes}"
                  </p>
                )}

                {/* Footer link */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-400 text-[11px] truncate max-w-[200px]">
                    {trade.setup ? `Setup: ${trade.setup}` : `Trade #${trade.trade_number}`}
                  </span>
                  <span className="text-blue-600 font-semibold flex items-center gap-1 hover:underline">
                    View Details & Lessons <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* SORTABLE TABLE VIEW */
        <div className="rounded-2xl border border-slate-200 bg-white/95 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs text-slate-800">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider select-none">
                  <th className="py-3 px-4 cursor-pointer hover:text-slate-900" onClick={() => handleSort('trade_number')}>
                    <div className="flex items-center gap-1"># <ArrowUpDown className="h-3 w-3" /></div>
                  </th>
                  <th className="py-3 px-4 cursor-pointer hover:text-slate-900" onClick={() => handleSort('entry_date')}>
                    <div className="flex items-center gap-1">Date <ArrowUpDown className="h-3 w-3" /></div>
                  </th>
                  <th className="py-3 px-4 cursor-pointer hover:text-slate-900" onClick={() => handleSort('symbol')}>
                    <div className="flex items-center gap-1">Symbol <ArrowUpDown className="h-3 w-3" /></div>
                  </th>
                  <th className="py-3 px-4">Market</th>
                  <th className="py-3 px-4">Direction</th>
                  <th className="py-3 px-4 text-right">Entry</th>
                  <th className="py-3 px-4 text-right">Exit</th>
                  <th className="py-3 px-4 text-right">Qty</th>
                  <th className="py-3 px-4 text-right cursor-pointer hover:text-slate-900" onClick={() => handleSort('net_pnl')}>
                    <div className="flex items-center justify-end gap-1">Net P&L <ArrowUpDown className="h-3 w-3" /></div>
                  </th>
                  <th className="py-3 px-4 text-right cursor-pointer hover:text-slate-900" onClick={() => handleSort('actual_r_multiple')}>
                    <div className="flex items-center justify-end gap-1">R-Mult <ArrowUpDown className="h-3 w-3" /></div>
                  </th>
                  <th className="py-3 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedTrades.map((t) => {
                  const isProfitable = (t.net_pnl || 0) >= 0;
                  const isClosed = t.status === 'closed' || (t.exit_price !== undefined && t.exit_price !== null);
                  const tCurrency = getTradeCurrency(t);
                  return (
                    <tr
                      key={t.id}
                      onClick={() => {
                        setSelectedTrade(t);
                        setIsModalOpen(true);
                      }}
                      className="hover:bg-slate-50 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-4 font-mono text-slate-400">#{t.trade_number}</td>
                      <td className="py-3 px-4 text-slate-500">
                        {new Date(t.entry_date).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900">{t.symbol}</td>
                      <td className="py-3 px-4 uppercase text-[11px] text-slate-500">
                        {getMarketLabel(t.market)} <span className="font-mono text-[10px] text-slate-400">({tCurrency})</span>
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          variant={t.direction === 'long' ? 'profit' : 'loss'}
                          size="sm"
                          className="font-bold uppercase"
                        >
                          {t.direction}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-slate-900">
                        {formatPrice(t.entry_price, tCurrency)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-slate-900">
                        {t.exit_price !== undefined && t.exit_price !== null ? formatPrice(t.exit_price, tCurrency) : '—'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-slate-600">{t.quantity}</td>
                      <td
                        className={`py-3 px-4 text-right font-mono font-bold ${
                          isProfitable ? 'text-emerald-600' : 'text-red-600'
                        }`}
                      >
                        {formatCurrency(t.net_pnl, tCurrency)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-slate-700">
                        {t.actual_r_multiple !== undefined
                          ? `${t.actual_r_multiple > 0 ? '+' : ''}${t.actual_r_multiple.toFixed(2)}R`
                          : '—'}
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
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. Pagination */}
      {processedTrades.length > pageSize && (
        <div className="flex items-center justify-between p-3 rounded-2xl bg-white/90 border border-slate-200 text-xs text-slate-500 shadow-sm">
          <span>
            Showing {paginatedTrades.length} of {processedTrades.length} trades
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
