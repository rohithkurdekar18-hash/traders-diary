import React from 'react';
import {
  Calendar,
  Clock,
  Target,
  ShieldAlert,
  Award,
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
import { formatCurrency, formatPercent } from '../../lib/utils';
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

  const handleDelete = async () => {
    if (window.confirm(`Are you sure you want to delete this trade for ${trade.symbol}?`)) {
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
      title={`${trade.symbol} — Trade Review`}
      description={`Trade #${trade.trade_number || ''} • ${trade.market.toUpperCase()} • ${trade.direction.toUpperCase()}`}
      size="lg"
    >
      <div className="space-y-6">
        {/* Friendly Top Outcome Banner */}
        <div
          className={`p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            !isClosed
              ? 'bg-blue-950/40 border-blue-800/60 text-blue-200'
              : isProfitable
              ? 'bg-green-950/40 border-green-800/70 text-green-200'
              : 'bg-red-950/40 border-red-800/70 text-red-200'
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div
              className={`p-3 rounded-2xl ${
                !isClosed
                  ? 'bg-blue-600 text-white'
                  : isProfitable
                  ? 'bg-profit text-white'
                  : 'bg-loss text-white'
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
              <span className="text-[11px] font-bold uppercase tracking-wider opacity-80">
                {!isClosed ? 'Active Trade (Still Open)' : isProfitable ? 'Winning Trade' : 'Losing Trade'}
              </span>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-2xl font-bold font-mono tracking-tight text-white">
                  {!isClosed ? 'In Progress' : formatCurrency(trade.net_pnl)}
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
              <div className="px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-700 text-right">
                <span className="text-[10px] text-slate-400 block font-bold">R-MULTIPLE</span>
                <span className="text-sm font-bold font-mono text-white">
                  {trade.actual_r_multiple > 0 ? '+' : ''}
                  {trade.actual_r_multiple}R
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
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <Info className="h-3.5 w-3.5 text-blue-400" /> Trade Execution Summary
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
              <span className="text-slate-400 block text-[11px]">Action</span>
              <p className="font-bold text-white text-sm mt-0.5 uppercase">
                {trade.direction === 'long' ? 'Bought (Long ▲)' : 'Sold Short (Short ▼)'}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
              <span className="text-slate-400 block text-[11px]">Quantity / Size</span>
              <p className="font-bold text-white text-sm mt-0.5 font-mono">
                {trade.quantity} {trade.market === 'options' ? 'Contracts' : 'Shares/Units'}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
              <span className="text-slate-400 block text-[11px]">Bought At (Entry)</span>
              <p className="font-bold text-white text-sm mt-0.5 font-mono">
                ${trade.entry_price.toFixed(2)}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
              <span className="text-slate-400 block text-[11px]">Sold At (Exit)</span>
              <p className="font-bold text-white text-sm mt-0.5 font-mono">
                {trade.exit_price ? `$${trade.exit_price.toFixed(2)}` : 'Not exited yet'}
              </p>
            </div>
          </div>
        </div>

        {/* 2. Fees & Financials */}
        <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-800 text-xs space-y-2">
          <div className="flex justify-between items-center text-slate-400">
            <span>Gross Trade Return:</span>
            <span className="font-mono text-slate-200 font-semibold">{formatCurrency(trade.gross_pnl)}</span>
          </div>
          <div className="flex justify-between items-center text-slate-400">
            <span>Broker & Exchange Fees:</span>
            <span className="font-mono text-slate-300">
              -{formatCurrency((trade.brokerage_fee || 0) + (trade.other_charges || 0))}
            </span>
          </div>
          <div className="pt-2 border-t border-slate-800/80 flex justify-between items-center font-bold text-sm">
            <span className="text-white">Final Net Money Made / Lost:</span>
            <span className={`font-mono ${isProfitable ? 'text-profit' : 'text-loss'}`}>
              {formatCurrency(trade.net_pnl)}
            </span>
          </div>
        </div>

        {/* 3. Risk & Target Plan */}
        {(trade.stop_loss || trade.target_price) && (
          <div className="p-4 rounded-xl bg-slate-800/30 border border-slate-800/80 space-y-3">
            <h4 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <ShieldAlert className="h-4 w-4 text-orange-400" /> Planned Risk Strategy
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <span className="text-slate-400 text-[11px] block">Stop Loss (Safety Exit):</span>
                <p className="font-mono text-loss font-semibold mt-0.5">
                  {trade.stop_loss ? `$${trade.stop_loss.toFixed(2)}` : 'No stop loss set'}
                </p>
              </div>
              <div>
                <span className="text-slate-400 text-[11px] block">Target Price (Goal):</span>
                <p className="font-mono text-profit font-semibold mt-0.5">
                  {trade.target_price ? `$${trade.target_price.toFixed(2)}` : 'No target set'}
                </p>
              </div>
              <div>
                <span className="text-slate-400 text-[11px] block">Risk vs Reward:</span>
                <p className="font-mono text-blue-400 font-bold mt-0.5">
                  {trade.planned_rr ? `1 : ${trade.planned_rr.toFixed(2)}` : 'N/A'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 4. Notes & Reflection */}
        {trade.notes && (
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-slate-300 block">
              📝 Why did you take this trade?
            </span>
            <p className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 text-xs text-slate-200 leading-relaxed whitespace-pre-wrap">
              {trade.notes}
            </p>
          </div>
        )}

        {trade.lessons_learned && (
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-emerald-400 block">
              💡 What did you learn?
            </span>
            <p className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-900/40 text-xs text-emerald-200 leading-relaxed">
              {trade.lessons_learned}
            </p>
          </div>
        )}

        <div className="flex items-center gap-2 text-xs">
          {trade.is_rule_followed ? (
            <span className="inline-flex items-center gap-1.5 text-emerald-400 font-medium">
              <CheckCircle2 className="h-4 w-4" /> You followed your trading rules on this trade
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-amber-400 font-medium">
              <XCircle className="h-4 w-4" /> Rule violation reported
            </span>
          )}
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-800">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDelete}
            className="text-xs text-loss hover:bg-red-500/10"
          >
            <Trash2 className="h-3.5 w-3.5 mr-1" /> Delete Trade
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
