import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Award,
  CheckCircle2,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  isSameMonth,
  isSameDay,
  eachDayOfInterval,
} from 'date-fns';
import { Card, CardTitle, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { useTradeStore } from '../../store/tradeStore';
import { usePsychologyStore } from '../../store/psychologyStore';
import { Trade } from '../../types/database.types';
import { formatCurrency } from '../../lib/utils';

export const TradingCalendarPage: React.FC = () => {
  const { trades } = useTradeStore();
  const { journalEntries, records: psychRecords } = usePsychologyStore();

  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [isDayModalOpen, setIsDayModalOpen] = useState(false);

  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));

  // Date range for grid
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: startDate, end: endDate });

  // Map trades by YYYY-MM-DD
  const dayTradesMap: Record<string, Trade[]> = {};
  trades.forEach((t) => {
    const d = t.exit_date ? t.exit_date.split('T')[0] : t.entry_date.split('T')[0];
    if (!dayTradesMap[d]) dayTradesMap[d] = [];
    dayTradesMap[d].push(t);
  });

  // Calculate day details for modal
  const selectedDateStr = selectedDay ? format(selectedDay, 'yyyy-MM-dd') : '';
  const selectedDayTrades = selectedDateStr ? dayTradesMap[selectedDateStr] || [] : [];
  const selectedDayJournal = journalEntries.find((j) => j.date === selectedDateStr);
  const selectedDayPsych = psychRecords.find((p) => p.entry_date === selectedDateStr);

  const selectedDayNetPnl = selectedDayTrades.reduce((sum, t) => sum + (t.net_pnl || 0), 0);

  // Month cumulative summary
  const monthStr = format(currentMonth, 'yyyy-MM');
  const monthTrades = trades.filter((t) =>
    (t.exit_date && t.exit_date.startsWith(monthStr)) || t.entry_date.startsWith(monthStr)
  );
  const monthNetPnl = monthTrades.reduce((sum, t) => sum + (t.net_pnl || 0), 0);
  const monthWins = monthTrades.filter((t) => (t.net_pnl || 0) > 0).length;

  return (
    <div className="space-y-6">
      {/* Calendar Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
            Trading Calendar
          </h1>
          <p className="text-xs text-slate-600">
            Daily net performance, execution frequency, and discipline consistency
          </p>
        </div>

        {/* Month Navigation & Stats Pill */}
        <div className="flex items-center gap-3">
          <Badge
            variant={monthNetPnl >= 0 ? 'profit' : 'loss'}
            size="md"
            className="font-mono text-xs py-1.5 px-3"
          >
            {format(currentMonth, 'MMMM yyyy')}: {formatCurrency(monthNetPnl)} ({monthWins}W / {monthTrades.length - monthWins}L)
          </Badge>

          <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-1 shadow-sm">
            <Button variant="ghost" size="icon" onClick={prevMonth} className="h-7 w-7">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-xs font-bold px-2 text-slate-800">
              {format(currentMonth, 'MMM yyyy')}
            </span>
            <Button variant="ghost" size="icon" onClick={nextMonth} className="h-7 w-7">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Calendar Matrix Card */}
      <Card className="p-4 overflow-hidden">
        {/* Days of Week Header */}
        <div className="grid grid-cols-7 gap-2 mb-2 text-center text-xs font-bold text-slate-500 uppercase tracking-wider py-2 border-b border-slate-100">
          <div>Mon</div>
          <div>Tue</div>
          <div>Wed</div>
          <div>Thu</div>
          <div>Fri</div>
          <div className="text-slate-400">Sat</div>
          <div className="text-slate-400">Sun</div>
        </div>

        {/* Calendar Day Cells */}
        <div className="grid grid-cols-7 gap-2">
          {days.map((day) => {
            const dateStr = format(day, 'yyyy-MM-dd');
            const dayTrades = dayTradesMap[dateStr] || [];
            const hasTrades = dayTrades.length > 0;
            const netPnl = dayTrades.reduce((sum, t) => sum + (t.net_pnl || 0), 0);
            const isProfit = netPnl > 0.01;
            const isLoss = netPnl < -0.01;
            const isCurrentMonth = isSameMonth(day, currentMonth);

            return (
              <div
                key={dateStr}
                onClick={() => {
                  setSelectedDay(day);
                  setIsDayModalOpen(true);
                }}
                className={`min-h-[96px] p-2 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                  !isCurrentMonth
                    ? 'opacity-40 border-slate-100 bg-slate-50/40'
                    : hasTrades
                    ? isProfit
                      ? 'border-emerald-200 bg-emerald-50/70 hover:border-emerald-400'
                      : isLoss
                      ? 'border-red-200 bg-red-50/70 hover:border-red-400'
                      : 'border-slate-200 bg-slate-50 hover:border-slate-400'
                    : 'border-slate-100 bg-white/70 hover:border-blue-300'
                }`}
              >
                {/* Date number */}
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-bold ${
                      isSameDay(day, new Date())
                        ? 'h-5 w-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px]'
                        : 'text-slate-600'
                    }`}
                  >
                    {format(day, 'd')}
                  </span>
                  {hasTrades && (
                    <span className="text-[10px] font-mono font-semibold text-slate-500">
                      {dayTrades.length}T
                    </span>
                  )}
                </div>

                {/* Day Net P&L */}
                {hasTrades ? (
                  <div className="text-right mt-1">
                    <p
                      className={`text-xs font-bold font-mono tracking-tight ${
                        isProfit ? 'text-emerald-700' : isLoss ? 'text-red-700' : 'text-slate-500'
                      }`}
                    >
                      {formatCurrency(netPnl)}
                    </p>
                  </div>
                ) : (
                  <div className="h-4" />
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Day Inspector Modal */}
      <Modal
        isOpen={isDayModalOpen}
        onClose={() => setIsDayModalOpen(false)}
        title={selectedDay ? format(selectedDay, 'EEEE, MMMM d, yyyy') : 'Daily Audit'}
        description="Daily journal breakdown, trade list, and psychological review"
        size="lg"
      >
        <div className="space-y-6">
          {/* Day Summary Header */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase">DAY NET RESULT</span>
              <p
                className={`text-xl font-bold font-mono mt-0.5 ${
                  selectedDayNetPnl >= 0 ? 'text-emerald-600' : 'text-red-600'
                }`}
              >
                {formatCurrency(selectedDayNetPnl)}
              </p>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-bold text-slate-500 uppercase">EXECUTIONS</span>
              <p className="text-base font-bold font-mono text-slate-900 mt-0.5">
                {selectedDayTrades.length} Trades
              </p>
            </div>
          </div>

          {/* Trade List on this date */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-700">Trades Executed on this Date</h4>
            {selectedDayTrades.length === 0 ? (
              <p className="text-xs text-slate-500 italic p-4 rounded-xl bg-slate-50 border border-slate-200">
                No trades were recorded on this day.
              </p>
            ) : (
              <div className="space-y-2">
                {selectedDayTrades.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <Badge variant={t.direction === 'long' ? 'profit' : 'loss'} size="sm">
                        {t.direction.toUpperCase()}
                      </Badge>
                      <div>
                        <span className="font-bold text-slate-900">{t.symbol}</span>
                        <span className="text-slate-500 ml-2">Qty: {t.quantity}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span
                        className={`font-mono font-bold ${
                          (t.net_pnl || 0) >= 0 ? 'text-emerald-600' : 'text-red-600'
                        }`}
                      >
                        {formatCurrency(t.net_pnl)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Daily Reflection & Discipline Note */}
          {selectedDayJournal && (
            <div className="space-y-2 p-4 rounded-xl bg-blue-50/50 border border-blue-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <Award className="h-4 w-4 text-emerald-600" /> {selectedDayJournal.title}
                </span>
                <Badge variant="profit" size="sm">
                  Discipline: {selectedDayJournal.daily_discipline_score}/100
                </Badge>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">{selectedDayJournal.content}</p>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};
