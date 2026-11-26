import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Filter,
  Plus,
  Download,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Calendar,
} from 'lucide-react';
import Papa from 'papaparse';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { TradeDetailsModal } from './TradeDetailsModal';
import { useTradeStore } from '../../store/tradeStore';
import { useAccountStore } from '../../store/accountStore';
import { Trade } from '../../types/database.types';
import { formatCurrency, formatPercent } from '../../lib/utils';

export const JournalPage: React.FC = () => {
  const navigate = useNavigate();
  const { trades, filters, setFilters, resetFilters, getFilteredTrades } = useTradeStore();
  const { accounts } = useAccountStore();

  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Sorting
  const [sortField, setSortField] = useState<keyof Trade>('entry_date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const filteredTrades = getFilteredTrades();

  // Sorted trades
  const sortedTrades = useMemo(() => {
    return [...filteredTrades].sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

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
  }, [filteredTrades, sortField, sortDirection]);

  // Paginated items
  const totalPages = Math.ceil(sortedTrades.length / pageSize) || 1;
  const paginatedTrades = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedTrades.slice(start, start + pageSize);
  }, [sortedTrades, currentPage, pageSize]);

  const handleSort = (field: keyof Trade) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const handleExportCsv = () => {
    const exportData = sortedTrades.map((t) => ({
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
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            Trade Journal
          </h1>
          <p className="text-xs text-slate-400">
            Audit, inspect, filter, and review every recorded market trade
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleExportCsv} className="text-xs">
            <Download className="h-3.5 w-3.5 mr-1" /> Export CSV
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/add-trade')}
            className="text-xs font-semibold"
          >
            <Plus className="h-3.5 w-3.5 mr-1" /> Add Trade
          </Button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <Card className="p-4 border-slate-800 bg-slate-900/90 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
            <Input
              value={filters.searchQuery || ''}
              onChange={(e) => setFilters({ searchQuery: e.target.value })}
              placeholder="Search symbol, notes, setup..."
              className="pl-8 text-xs h-9 bg-slate-950/80"
            />
          </div>

          <Select
            value={filters.dateRange}
            onChange={(e) => setFilters({ dateRange: e.target.value as any })}
            className="text-xs h-9 bg-slate-950/80"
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
            className="text-xs h-9 bg-slate-950/80"
          >
            <option value="all">All Markets</option>
            <option value="stocks">Stocks</option>
            <option value="options">Options</option>
            <option value="futures">Futures</option>
            <option value="crypto">Crypto</option>
            <option value="forex">Forex</option>
          </Select>

          <Select
            value={filters.direction || 'all'}
            onChange={(e) => setFilters({ direction: e.target.value as any })}
            className="text-xs h-9 bg-slate-950/80"
          >
            <option value="all">All Directions</option>
            <option value="long">Long Only</option>
            <option value="short">Short Only</option>
          </Select>

          <Select
            value={filters.status || 'all'}
            onChange={(e) => setFilters({ status: e.target.value as any })}
            className="text-xs h-9 bg-slate-950/80"
          >
            <option value="all">All Statuses</option>
            <option value="closed">Closed Only</option>
            <option value="open">Open Positions</option>
          </Select>
        </div>
      </Card>

      {/* Main Journal Data Table */}
      <Card className="p-0 border-slate-800 bg-slate-900/90 overflow-hidden">
        {paginatedTrades.length === 0 ? (
          <div className="p-8">
            <EmptyState
              icon={BookOpen}
              title="No trades match your criteria"
              description="Try adjusting your filters, searching for a different symbol, or record your next trade."
              actionLabel="Add Trade"
              onAction={() => navigate('/add-trade')}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/40 text-[11px] font-bold text-slate-400 uppercase tracking-wider select-none">
                  <th
                    className="py-3 px-4 cursor-pointer hover:text-white"
                    onClick={() => handleSort('trade_number')}
                  >
                    <div className="flex items-center gap-1">
                      # <ArrowUpDown className="h-3 w-3" />
                    </div>
                  </th>
                  <th
                    className="py-3 px-4 cursor-pointer hover:text-white"
                    onClick={() => handleSort('entry_date')}
                  >
                    <div className="flex items-center gap-1">
                      Date <ArrowUpDown className="h-3 w-3" />
                    </div>
                  </th>
                  <th
                    className="py-3 px-4 cursor-pointer hover:text-white"
                    onClick={() => handleSort('symbol')}
                  >
                    <div className="flex items-center gap-1">
                      Symbol <ArrowUpDown className="h-3 w-3" />
                    </div>
                  </th>
                  <th className="py-3 px-4">Market</th>
                  <th className="py-3 px-4">Direction</th>
                  <th className="py-3 px-4 text-right">Entry</th>
                  <th className="py-3 px-4 text-right">Exit</th>
                  <th className="py-3 px-4 text-right">Qty</th>
                  <th
                    className="py-3 px-4 text-right cursor-pointer hover:text-white"
                    onClick={() => handleSort('net_pnl')}
                  >
                    <div className="flex items-center justify-end gap-1">
                      Net P&L <ArrowUpDown className="h-3 w-3" />
                    </div>
                  </th>
                  <th
                    className="py-3 px-4 text-right cursor-pointer hover:text-white"
                    onClick={() => handleSort('actual_r_multiple')}
                  >
                    <div className="flex items-center justify-end gap-1">
                      R-Mult <ArrowUpDown className="h-3 w-3" />
                    </div>
                  </th>
                  <th className="py-3 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs">
                {paginatedTrades.map((t) => {
                  const isProfitable = (t.net_pnl || 0) >= 0;
                  return (
                    <tr
                      key={t.id}
                      onClick={() => {
                        setSelectedTrade(t);
                        setIsModalOpen(true);
                      }}
                      className="hover:bg-slate-800/40 cursor-pointer transition-colors"
                    >
                      <td className="py-3.5 px-4 font-mono text-slate-400">
                        #{t.trade_number}
                      </td>
                      <td className="py-3.5 px-4 text-slate-300">
                        {new Date(t.entry_date).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-100 flex items-center gap-1.5">
                        <span>{t.symbol}</span>
                      </td>
                      <td className="py-3.5 px-4 uppercase text-[11px] text-slate-400">
                        {t.market}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge
                          variant={t.direction === 'long' ? 'profit' : 'loss'}
                          size="sm"
                          className="uppercase font-bold"
                        >
                          {t.direction}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-slate-300">
                        ${t.entry_price.toFixed(2)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-slate-300">
                        {t.exit_price !== undefined && t.exit_price !== null
                          ? `$${t.exit_price.toFixed(2)}`
                          : '—'}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-slate-400">
                        {t.quantity}
                      </td>
                      <td
                        className={`py-3.5 px-4 text-right font-mono font-bold ${
                          isProfitable ? 'text-profit' : 'text-loss'
                        }`}
                      >
                        {formatCurrency(t.net_pnl)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-slate-200">
                        {t.actual_r_multiple !== undefined
                          ? `${t.actual_r_multiple > 0 ? '+' : ''}${t.actual_r_multiple.toFixed(2)}R`
                          : '—'}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <Badge
                          variant={t.status === 'closed' ? (isProfitable ? 'profit' : 'loss') : 'info'}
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
        )}

        {/* Pagination Toolbar */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-slate-800 bg-slate-950/40 text-xs text-slate-400">
          <span>
            Showing {paginatedTrades.length} of {sortedTrades.length} trades
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="h-7 px-2"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>
            <span>
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="h-7 px-2"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </Card>

      {/* Trade Details Modal */}
      <TradeDetailsModal
        trade={selectedTrade}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onEdit={(trade) => {
          // Navigate to add-trade or open edit
          navigate('/add-trade');
        }}
      />
    </div>
  );
};
