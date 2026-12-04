import React from 'react';
import {
  Calendar,
  Clock,
  ShieldAlert,
  Trash2,
  Copy,
  Edit,
  TrendingUp,
  TrendingDown,
  Info,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Trade } from '../../types/database.types';
import { formatCurrency, formatPercent, formatPrice, getMarketLabel, getTradeCurrency } from '../../lib/utils';
import { useTradeStore } from '../../store/tradeStore';

interface TradeDetailsModalProps {
  trade: Trade | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (trade: Trade) => void;
}

export const TradeDetailsModal: React.FC<TradeDetailsModalProps> = ({
  trade,
  isOpen,
  onClose,
  onEdit,
}) => {
  const { deleteTrade, duplicateTrade } = useTradeStore();

  if (!trade) return null;

  const isClosed = trade.status === 'closed' || (trade.exit_price !== undefined && trade.exit_price !== null);
  const isProfitable = (trade.net_pnl || 0) >= 0;
  const tradeCurrency = getTradeCurrency(trade);

  const handleDelete = async () => {
    if (window.confirm(`Are you sure you want to delete trade #${trade.trade_number || ''} (${trade.symbol})?`)) {
      await deleteTrade(trade.id);
      onClose();
    }
  };

  const handleDuplicate = async () => {
    await duplicateTrade(trade.id);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${trade.symbol} — Trade Review (${tradeCurrency})`}
      description={`Trade #${trade.trade_number || ''} • ${getMarketLabel(trade.market)} • ${trade.trading_style.toUpperCase()} • ${trade.direction.toUpperCase()}`}
      size="lg"
    >
      <div className="space-y-5 text-slate-800">
        {/* Friendly Top Outcome Banner */}
        <div
          className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            !isClosed
              ? 'bg-blue-50 border-blue-200 text-blue-900'
              : isProfitable
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div
              className={`p-3 rounded-2xl ${
                !isClosed
                  ? 'bg-blue-600 text-white'
                  : isProfitable
                  ? 'bg-emerald-600 text-white'
                  : 'bg-red-600 text-white'
              }`}
            >
              {!isClosed ? (
                <Clock className="h-6 w-6" />
              ) : isProfitable ? (
                <TrendingUp className="h-6 w-6" />
              ) : (
                <TrendingDown className="h-6 w-6" />
              )}
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider opacity-75">
                {!isClosed ? 'Active Trade (Still Open)' : isProfitable ? 'Winning Trade' : 'Losing Trade'}
              </span>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-2xl font-bold font-mono tracking-tight">
                  {!isClosed ? 'In Progress' : formatCurrency(trade.net_pnl, tradeCurrency)}
                </span>
                {isClosed && (
                  <span className="text-xs font-mono font-semibold">
                    ({formatPercent(trade.pnl_percentage)})
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {trade.actual_r_multiple !== undefined && (
              <div className="px-3 py-1.5 rounded-xl bg-white/90 border border-slate-200 text-right">
                <span className="text-[10px] text-slate-500 block font-bold">R-MULTIPLE</span>
                <span className="text-sm font-bold font-mono text-slate-900">
                  {trade.actual_r_multiple > 0 ? '+' : ''}
                  {trade.actual_r_multiple.toFixed(2)}R
                </span>
              </div>
            )}
            <Badge
              variant={!isClosed ? 'info' : isProfitable ? 'profit' : 'loss'}
              size="md"
              className="text-xs uppercase px-3 py-1"
            >
              {trade.status}
            </Badge>
          </div>
        </div>

        {/* 1. What was bought & sold */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <Info className="h-3.5 w-3.5 text-blue-600" /> Trade Execution Summary
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-slate-500 block text-[11px]">Action</span>
              <p className="font-bold text-slate-900 text-sm mt-0.5 uppercase">
                {trade.direction === 'long' ? 'Bought (Long ▲)' : 'Sold Short (Short ▼)'}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-slate-500 block text-[11px]">Quantity / Size</span>
              <p className="font-bold text-slate-900 text-sm mt-0.5 font-mono">
                {trade.quantity} {trade.market === 'options' || trade.market === 'indian_options' ? 'Qty/Contracts' : 'Units'}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-slate-500 block text-[11px]">Bought At (Entry)</span>
              <p className="font-bold text-slate-900 text-sm mt-0.5 font-mono">
                {formatPrice(trade.entry_price, tradeCurrency)}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-slate-500 block text-[11px]">Sold At (Exit)</span>
              <p className="font-bold text-slate-900 text-sm mt-0.5 font-mono">
                {trade.exit_price !== undefined && trade.exit_price !== null
                  ? formatPrice(trade.exit_price, tradeCurrency)
                  : 'Not exited yet'}
              </p>
            </div>
          </div>
        </div>

        {/* 2. Fees & Financials */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
          <div className="flex justify-between items-center text-slate-600">
            <span>Gross Trade Return:</span>
            <span className="font-mono text-slate-900 font-semibold">{formatCurrency(trade.gross_pnl, tradeCurrency)}</span>
          </div>
          <div className="flex justify-between items-center text-slate-600">
            <span>Broker & Exchange Fees:</span>
            <span className="font-mono text-slate-700">
              -{formatCurrency((trade.brokerage_fee || 0) + (trade.other_charges || 0), tradeCurrency)}
            </span>
          </div>
          <div className="pt-2 border-t border-slate-200 flex justify-between items-center font-bold text-sm">
            <span className="text-slate-900">Final Net Money Made / Lost:</span>
            <span className={`font-mono ${isProfitable ? 'text-emerald-600' : 'text-red-600'}`}>
              {formatCurrency(trade.net_pnl, tradeCurrency)}
            </span>
          </div>
        </div>

        {/* 3. Risk & Target Plan */}
        <div className="p-4 rounded-xl bg-orange-50/50 border border-orange-200/80 space-y-3">
          <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
            <ShieldAlert className="h-4 w-4 text-orange-600" /> Planned Risk Parameters
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <span className="text-slate-500 text-[11px] block">Stop Loss:</span>
              <p className="font-mono text-red-600 font-semibold mt-0.5">
                {trade.stop_loss ? formatPrice(trade.stop_loss, tradeCurrency) : 'None'}
              </p>
            </div>
            <div>
              <span className="text-slate-500 text-[11px] block">Take Profit:</span>
              <p className="font-mono text-emerald-600 font-semibold mt-0.5">
                {trade.target_price ? formatPrice(trade.target_price, tradeCurrency) : 'None'}
              </p>
            </div>
            <div>
              <span className="text-slate-500 text-[11px] block">Risk Amount:</span>
              <p className="font-mono text-slate-800 font-semibold mt-0.5">
                {formatCurrency(trade.initial_risk_amount, tradeCurrency)}
              </p>
            </div>
            <div>
              <span className="text-slate-500 text-[11px] block">Planned R:R:</span>
              <p className="font-mono text-blue-600 font-bold mt-0.5">
                {trade.planned_rr ? `1 : ${trade.planned_rr.toFixed(2)}` : 'N/A'}
              </p>
            </div>
          </div>
        </div>

        {/* Timestamps */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="space-y-1">
            <span className="text-slate-500">Entry Timestamp:</span>
            <p className="text-slate-800 flex items-center gap-1.5 font-mono">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              {new Date(trade.entry_date).toLocaleString()}
            </p>
          </div>
          {trade.exit_date && (
            <div className="space-y-1">
              <span className="text-slate-500">Exit Timestamp:</span>
              <p className="text-slate-800 flex items-center gap-1.5 font-mono">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                {new Date(trade.exit_date).toLocaleString()}
              </p>
            </div>
          )}
        </div>

        {/* 4. Notes & Reflection */}
        {trade.notes && (
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-slate-700 block">
              Execution Notes
            </span>
            <p className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
              {trade.notes}
            </p>
          </div>
        )}

        {trade.lessons_learned && (
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-emerald-700 block">
              Key Lesson / Takeaway
            </span>
            <p className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 leading-relaxed">
              {trade.lessons_learned}
            </p>
          </div>
        )}

        <div className="flex items-center gap-2 text-xs">
          {trade.is_rule_followed ? (
            <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
              <CheckCircle2 className="h-4 w-4" /> Trading plan rules strictly followed
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-amber-700 font-medium">
              <XCircle className="h-4 w-4" /> Rule violation reported
            </span>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDelete}
            className="text-xs text-red-600 hover:bg-red-50 hover:text-red-700"
          >
            <Trash2 className="h-3.5 w-3.5 mr-1" /> Delete
          </Button>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleDuplicate} className="text-xs">
              <Copy className="h-3.5 w-3.5 mr-1" /> Duplicate
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                onClose();
                onEdit(trade);
              }}
              className="text-xs font-semibold"
            >
              <Edit className="h-3.5 w-3.5 mr-1" /> Edit Trade
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
