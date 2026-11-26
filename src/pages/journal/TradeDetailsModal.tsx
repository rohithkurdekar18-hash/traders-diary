import React from 'react';
import {
  Calendar,
  Clock,
  Target,
  ShieldAlert,
  Award,
  Layers,
  FileText,
  Trash2,
  Copy,
  Edit,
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

  const isProfitable = (trade.net_pnl || 0) >= 0;

  const handleDelete = async () => {
    if (window.confirm(`Are you sure you want to delete trade #${trade.trade_number} (${trade.symbol})?`)) {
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
      title={`Trade #${trade.trade_number || ''} — ${trade.symbol}`}
      description={`${trade.market.toUpperCase()} | ${trade.trading_style.toUpperCase()} | ${trade.direction.toUpperCase()}`}
      size="lg"
    >
      <div className="space-y-6">
        {/* Outcome Header Banner */}
        <div className="flex flex-wrap items-center justify-between p-4 rounded-xl bg-slate-950/80 border border-slate-800 gap-4">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              NET OUTCOME
            </span>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span
                className={`text-2xl font-bold font-mono tracking-tight ${
                  isProfitable ? 'text-profit' : 'text-loss'
                }`}
              >
                {formatCurrency(trade.net_pnl)}
              </span>
              <span
                className={`text-xs font-semibold font-mono ${
                  isProfitable ? 'text-profit' : 'text-loss'
                }`}
              >
                ({formatPercent(trade.pnl_percentage)})
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                R-MULTIPLE
              </span>
              <p className="text-base font-bold font-mono text-slate-100 mt-0.5">
                {trade.actual_r_multiple !== undefined
                  ? `${trade.actual_r_multiple > 0 ? '+' : ''}${trade.actual_r_multiple.toFixed(2)}R`
                  : 'N/A'}
              </p>
            </div>
            <Badge
              variant={trade.status === 'closed' ? (isProfitable ? 'profit' : 'loss') : 'info'}
              size="md"
              className="uppercase"
            >
              {trade.status}
            </Badge>
          </div>
        </div>

        {/* Pricing & Execution Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800">
            <span className="text-[10px] text-slate-400">Entry Price</span>
            <p className="text-sm font-bold font-mono text-white mt-0.5">
              ${trade.entry_price.toFixed(2)}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800">
            <span className="text-[10px] text-slate-400">Exit Price</span>
            <p className="text-sm font-bold font-mono text-white mt-0.5">
              {trade.exit_price !== undefined && trade.exit_price !== null ? `$${trade.exit_price.toFixed(2)}` : 'Open'}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800">
            <span className="text-[10px] text-slate-400">Quantity</span>
            <p className="text-sm font-bold font-mono text-white mt-0.5">{trade.quantity}</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800">
            <span className="text-[10px] text-slate-400">Total Fees</span>
            <p className="text-sm font-bold font-mono text-slate-300 mt-0.5">
              {formatCurrency((trade.brokerage_fee || 0) + (trade.other_charges || 0))}
            </p>
          </div>
        </div>

        {/* Risk & Target Plan */}
        <div className="p-4 rounded-xl bg-slate-800/30 border border-slate-800/80 space-y-3">
          <h4 className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
            <ShieldAlert className="h-4 w-4 text-blue-400" /> Planned Risk Parameters
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <span className="text-slate-400 text-[11px]">Stop Loss:</span>
              <p className="font-mono text-loss font-semibold mt-0.5">
                {trade.stop_loss ? `$${trade.stop_loss.toFixed(2)}` : 'None'}
              </p>
            </div>
            <div>
              <span className="text-slate-400 text-[11px]">Take Profit:</span>
              <p className="font-mono text-profit font-semibold mt-0.5">
                {trade.target_price ? `$${trade.target_price.toFixed(2)}` : 'None'}
              </p>
            </div>
            <div>
              <span className="text-slate-400 text-[11px]">Risk Amount:</span>
              <p className="font-mono text-slate-300 mt-0.5">
                {formatCurrency(trade.initial_risk_amount)}
              </p>
            </div>
            <div>
              <span className="text-slate-400 text-[11px]">Planned R:R:</span>
              <p className="font-mono text-blue-400 font-bold mt-0.5">
                {trade.planned_rr ? `1 : ${trade.planned_rr.toFixed(2)}` : 'N/A'}
              </p>
            </div>
          </div>
        </div>

        {/* Timestamps & Setup */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="space-y-1">
            <span className="text-slate-400">Entry Timestamp:</span>
            <p className="text-slate-200 flex items-center gap-1.5 font-mono">
              <Calendar className="h-3.5 w-3.5 text-slate-500" />
              {new Date(trade.entry_date).toLocaleString()}
            </p>
          </div>
          {trade.exit_date && (
            <div className="space-y-1">
              <span className="text-slate-400">Exit Timestamp:</span>
              <p className="text-slate-200 flex items-center gap-1.5 font-mono">
                <Clock className="h-3.5 w-3.5 text-slate-500" />
                {new Date(trade.exit_date).toLocaleString()}
              </p>
            </div>
          )}
        </div>

        {/* Notes & Psychological Feedback */}
        {trade.notes && (
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5 text-blue-400" /> Execution Notes
            </span>
            <p className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
              {trade.notes}
            </p>
          </div>
        )}

        {trade.lessons_learned && (
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
              <Award className="h-3.5 w-3.5" /> Key Lesson / Rule Adherence
            </span>
            <p className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-900/40 text-xs text-emerald-200">
              {trade.lessons_learned}
            </p>
          </div>
        )}

        {/* Action Controls */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-800">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDelete}
            className="text-xs text-loss hover:bg-red-500/10"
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
              className="text-xs"
            >
              <Edit className="h-3.5 w-3.5 mr-1" /> Edit Trade
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
