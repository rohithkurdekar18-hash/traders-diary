import React from 'react';
import {
  Calendar,
  Clock,
  Trash2,
  TrendingUp,
  TrendingDown,
  Info,
  CheckCircle2,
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
}) => {
  const { deleteTrade } = useTradeStore();

  if (!trade) return null;

  const isClosed = trade.status === 'closed' || (trade.exit_price !== undefined && trade.exit_price !== null);
  const isProfitable = (trade.net_pnl || 0) >= 0;

  const handleDelete = async () => {
    if (window.confirm(`Delete this trade for ${trade.symbol}?`)) {
      await deleteTrade(trade.id);
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${trade.symbol} — Trade Details`}
      description={`Executed on ${new Date(trade.entry_date).toLocaleDateString()}`}
      size="md"
    >
      <div className="space-y-5 text-slate-800">
        {/* Simple Top Banner */}
        <div
          className={`p-4 rounded-xl border flex items-center justify-between ${
            !isClosed
              ? 'bg-blue-50 border-blue-200 text-blue-900'
              : isProfitable
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`p-2.5 rounded-xl ${
                !isClosed
                  ? 'bg-blue-600 text-white'
                  : isProfitable
                  ? 'bg-emerald-600 text-white'
                  : 'bg-red-600 text-white'
              }`}
            >
              {!isClosed ? (
                <Clock className="h-5 w-5" />
              ) : isProfitable ? (
                <TrendingUp className="h-5 w-5" />
              ) : (
                <TrendingDown className="h-5 w-5" />
              )}
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider block opacity-75">
                {!isClosed ? 'Open Position' : isProfitable ? 'Profit Made' : 'Loss'}
              </span>
              <span className="text-2xl font-bold font-mono">
                {!isClosed ? 'Still Holding' : formatCurrency(trade.net_pnl)}
              </span>
            </div>
          </div>

          <Badge
            variant={!isClosed ? 'info' : isProfitable ? 'profit' : 'loss'}
            size="md"
            className="uppercase font-bold"
          >
            {trade.direction === 'long' ? 'Buy' : 'Short'}
          </Badge>
        </div>

        {/* 4 Simple Details */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-slate-500 block text-[11px] font-medium">Bought At</span>
            <p className="font-bold text-slate-900 text-sm mt-0.5 font-mono">
              ${trade.entry_price.toFixed(2)}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-slate-500 block text-[11px] font-medium">Sold At</span>
            <p className="font-bold text-slate-900 text-sm mt-0.5 font-mono">
              {trade.exit_price ? `$${trade.exit_price.toFixed(2)}` : 'Open'}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-slate-500 block text-[11px] font-medium">Shares / Units</span>
            <p className="font-bold text-slate-900 text-sm mt-0.5 font-mono">
              {trade.quantity}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-slate-500 block text-[11px] font-medium">Return</span>
            <p className={`font-bold text-sm mt-0.5 font-mono ${isProfitable ? 'text-emerald-600' : 'text-red-600'}`}>
              {formatPercent(trade.pnl_percentage)}
            </p>
          </div>
        </div>

        {/* Notes */}
        {trade.notes && (
          <div className="space-y-1.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <span className="font-bold text-slate-700 block">Why did you take this trade?</span>
            <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
              {trade.notes}
            </p>
          </div>
        )}

        {/* Lessons */}
        {trade.lessons_learned && (
          <div className="space-y-1.5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs">
            <span className="font-bold text-amber-800 block">Lesson / Takeaway:</span>
            <p className="text-amber-900 leading-relaxed">
              {trade.lessons_learned}
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDelete}
            className="text-xs text-red-600 hover:bg-red-50 hover:text-red-700"
          >
            <Trash2 className="h-3.5 w-3.5 mr-1" /> Delete Trade
          </Button>

          <Button variant="outline" size="sm" onClick={onClose} className="text-xs">
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
};
