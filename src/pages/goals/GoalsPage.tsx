import React, { useState } from 'react';
import {
  Target,
  Plus,
  CheckCircle2,
  Award,
  Flame,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { Card, CardTitle, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { useGoalStore } from '../../store/watchlistStore';

export const GoalsPage: React.FC = () => {
  const { goals, addGoal, updateGoalProgress } = useGoalStore();
  const [isModalOpen, setIsModalOpen] = useState(false);

  // New Goal form states
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<'risk_discipline' | 'journaling' | 'profitability' | 'consistency' | 'psychology'>('risk_discipline');
  const [targetValue, setTargetValue] = useState<number | ''>(30);
  const [unit, setUnit] = useState('days');
  const [notes, setNotes] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !targetValue) return;

    addGoal({
      title,
      category,
      target_value: Number(targetValue),
      current_value: 0,
      unit,
      status: 'in_progress',
      notes,
    });

    setIsModalOpen(false);
    setTitle('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
            Discipline Goals & 30-Day Challenges
          </h1>
          <p className="text-xs text-slate-600">
            Build unshakeable trading habits, maintain streak consistency, and eliminate impulse mistakes
          </p>
        </div>

        <Button variant="primary" size="sm" onClick={() => setIsModalOpen(true)} className="text-xs font-bold bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white">
          <Plus className="h-3.5 w-3.5 mr-1" /> New Trading Challenge
        </Button>
      </div>

      {/* Goals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {goals.map((g) => {
          const progressPct = Math.min(100, Math.round((g.current_value / g.target_value) * 100));
          const isDone = g.status === 'achieved' || progressPct >= 100;

          return (
            <Card
              key={g.id}
              className={`p-5 flex flex-col justify-between space-y-4 transition-all ${
                isDone
                  ? 'border-emerald-300 bg-emerald-50/70'
                  : ''
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      {g.category.replace('_', ' ')}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 mt-0.5">{g.title}</h3>
                  </div>
                  <Badge variant={isDone ? 'profit' : 'info'} size="sm">
                    {isDone ? 'ACHIEVED' : 'IN PROGRESS'}
                  </Badge>
                </div>

                {g.notes && <p className="text-xs text-slate-600 leading-relaxed">{g.notes}</p>}

                {/* Progress Bar */}
                <div className="space-y-1.5 pt-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Progress:</span>
                    <span className="font-mono font-bold text-slate-900">
                      {g.current_value} / {g.target_value} {g.unit} ({progressPct}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        isDone ? 'bg-profit' : 'bg-primary'
                      }`}
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Progress Step Incrementer */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => updateGoalProgress(g.id, g.current_value + 1)}
                  disabled={isDone}
                  className="text-xs"
                >
                  +1 {g.unit} Progress
                </Button>

                {isDone && (
                  <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
                    <Award className="h-4 w-4" /> Challenge Mastered
                  </span>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create Discipline Goal"
        description="Establish actionable behavioral targets to master trading execution"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Goal / Challenge Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. 20 Days No Revenge Trades"
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value as any)}
            >
              <option value="risk_discipline">Risk Discipline</option>
              <option value="journaling">Daily Journaling</option>
              <option value="profitability">Profitability Target</option>
              <option value="consistency">Execution Consistency</option>
              <option value="psychology">Psychology & Emotional Control</option>
            </Select>
            <div className="grid grid-cols-2 gap-2">
              <Input
                label="Target Value"
                type="number"
                value={targetValue}
                onChange={(e) => setTargetValue(Number(e.target.value))}
                required
              />
              <Input
                label="Unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="days, trades, %"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Target Strategy Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="How will you hold yourself accountable to this goal?"
              className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900"
            />
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-100">
            <Button type="submit" variant="primary" size="sm">
              Launch Challenge
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
