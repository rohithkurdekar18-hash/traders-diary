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
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            Trading Calendar
          </h1>
          <p className="text-xs text-slate-400">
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

          <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-xl p-1">
            <Button variant="ghost" size="icon" onClick={prevMonth} className="h-7 w-7">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-xs font-semibold px-2 text-slate-200">
              {format(currentMonth, 'MMM yyyy')}
            </span>
            <Button variant="ghost" size="icon" onClick={nextMonth} className="h-7 w-7">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Calendar Matrix Card */}
      <Card className="p-4 border-slate-800 bg-slate-900/90 overflow-hidden">
        {/* Days of Week Header */}
        <div className="grid grid-cols-7 gap-2 mb-2 text-center text-xs font-semibold text-slate-400 uppercase tracking-wider py-2 border-b border-slate-800">
          <div>Mon</div>
          <div>Tue</div>
          <div>Wed</div>
          <div>Thu</div>
          <div>Fri</div>
          <div className="text-slate-600">Sat</div>
          <div className="text-slate-600">Sun</div>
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
                    ? 'opacity-30 border-slate-900 bg-slate-950/20'
                    : hasTrades
                    ? isProfit
                      ? 'border-green-800/60 bg-green-950/20 hover:border-green-500'
                      : isLoss
                      ? 'border-red-800/60 bg-red-950/20 hover:border-red-500'
                      : 'border-slate-700 bg-slate-800/40 hover:border-slate-500'
                    : 'border-slate-800/60 bg-slate-950/40 hover:border-slate-700'
                }`}
              >
                {/* Date number */}
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-semibold ${
                      isSameDay(day, new Date())
                        ? 'h-5 w-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px]'
                        : 'text-slate-400'
                    }`}
                  >
                    {format(day, 'd')}
                  </span>
                  {hasTrades && (
                    <span className="text-[10px] font-mono font-medium text-slate-400">
                      {dayTrades.length}T
                    </span>
                  )}
                </div>

                {/* Day Net P&L */}
                {hasTrades ? (
                  <div className="text-right mt-1">
                    <p
                      className={`text-xs font-bold font-mono tracking-tight ${
                        isProfit ? 'text-profit' : isLoss ? 'text-loss' : 'text-slate-400'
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
          <div className="flex items-center justify-between p-4 rounded-xl bg-slate-950/80 border border-slate-800">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase">DAY NET RESULT</span>
              <p
                className={`text-xl font-bold font-mono mt-0.5 ${
                  selectedDayNetPnl >= 0 ? 'text-profit' : 'text-loss'
                }`}
              >
                {formatCurrency(selectedDayNetPnl)}
              </p>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-bold text-slate-400 uppercase">EXECUTIONS</span>
              <p className="text-base font-bold font-mono text-white mt-0.5">
                {selectedDayTrades.length} Trades
              </p>
            </div>
          </div>

          {/* Trade List on this date */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-slate-300">Trades Executed on this Date</h4>
            {selectedDayTrades.length === 0 ? (
              <p className="text-xs text-slate-500 italic p-4 rounded-xl bg-slate-950/40 border border-slate-800">
                No trades were recorded on this day.
              </p>
            ) : (
              <div className="space-y-2">
                {selectedDayTrades.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-800/40 border border-slate-800 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <Badge variant={t.direction === 'long' ? 'profit' : 'loss'} size="sm">
                        {t.direction.toUpperCase()}
                      </Badge>
                      <div>
                        <span className="font-bold text-white">{t.symbol}</span>
                        <span className="text-slate-400 ml-2">Qty: {t.quantity}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span
                        className={`font-mono font-bold ${
                          (t.net_pnl || 0) >= 0 ? 'text-profit' : 'text-loss'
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
            <div className="space-y-2 p-4 rounded-xl bg-slate-800/30 border border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                  <Award className="h-4 w-4 text-emerald-400" /> {selectedDayJournal.title}
                </span>
                <Badge variant="profit" size="sm">
                  Discipline: {selectedDayJournal.daily_discipline_score}/100
                </Badge>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{selectedDayJournal.content}</p>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};
