import React, { useState } from 'react';
import {
  Brain,
  Smile,
  Frown,
  AlertOctagon,
  Flame,
  Award,
  Sparkles,
  Save,
  CheckCircle2,
} from 'lucide-react';
import { Card, CardTitle, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { usePsychologyStore } from '../../store/psychologyStore';

export const PsychologyJournalPage: React.FC = () => {
  const { records, journalEntries, addPsychologyRecord, saveJournalEntry } = usePsychologyStore();

  const todayStr = new Date().toISOString().split('T')[0];

  // Daily log state
  const [entryDate, setEntryDate] = useState(todayStr);
  const [moodBefore, setMoodBefore] = useState<'confident' | 'neutral' | 'anxious' | 'excited' | 'fearful' | 'distracted'>('confident');
  const [moodAfter, setMoodAfter] = useState<'satisfied' | 'frustrated' | 'calm' | 'euphoric' | 'regretful' | 'relieved'>('calm');
  const [confidence, setConfidence] = useState(8);
  const [fear, setFear] = useState(2);
  const [greed, setGreed] = useState(3);
  const [fomo, setFomo] = useState(1);
  const [stress, setStress] = useState(2);
  const [discipline, setDiscipline] = useState(9);
  const [revengeTrade, setRevengeTrade] = useState(false);
  const [overtraded, setOvertraded] = useState(false);
  const [reflection, setReflection] = useState('');
  const [journalTitle, setJournalTitle] = useState('Market Session Reflection');

  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSavePsychology = (e: React.FormEvent) => {
    e.preventDefault();

    addPsychologyRecord({
      entry_date: entryDate,
      mood_before: moodBefore,
      mood_after: moodAfter,
      confidence_level: confidence,
      fear_level: fear,
      greed_level: greed,
      fomo_level: fomo,
      stress_level: stress,
      discipline_level: discipline,
      revenge_trade: revengeTrade,
      overtraded,
      rule_violations: revengeTrade ? ['Revenge trading detected'] : overtraded ? ['Overtrading session'] : [],
      daily_reflection: reflection,
    });

    if (reflection) {
      saveJournalEntry({
        date: entryDate,
        title: journalTitle,
        content: reflection,
        daily_discipline_score: discipline * 10,
        market_sentiment: 'neutral',
        key_lessons: 'Maintain emotional detachment during volatility.',
      });
    }

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  // Emotion summary computation
  const avgDiscipline = records.length > 0
    ? (records.reduce((s, r) => s + r.discipline_level, 0) / records.length).toFixed(1)
    : '8.5';

  const avgStress = records.length > 0
    ? (records.reduce((s, r) => s + r.stress_level, 0) / records.length).toFixed(1)
    : '2.5';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          Psychology & Mindset Journal
        </h1>
        <p className="text-xs text-slate-400">
          Track emotional stability, cognitive biases, FOMO triggers, and discipline scores
        </p>
      </div>

      {/* Psychology KPI Banners */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 space-y-1.5 border-slate-800 bg-slate-900/90">
          <span className="text-[11px] font-semibold text-slate-400">AVERAGE DISCIPLINE</span>
          <p className="text-xl font-bold font-mono text-emerald-400">{avgDiscipline} / 10</p>
          <p className="text-[10px] text-slate-500">Plan adherence benchmark</p>
        </Card>

        <Card className="p-4 space-y-1.5 border-slate-800 bg-slate-900/90">
          <span className="text-[11px] font-semibold text-slate-400">STRESS LEVEL</span>
          <p className="text-xl font-bold font-mono text-blue-400">{avgStress} / 10</p>
          <p className="text-[10px] text-slate-500">Cognitive load score</p>
        </Card>

        <Card className="p-4 space-y-1.5 border-slate-800 bg-slate-900/90">
          <span className="text-[11px] font-semibold text-slate-400">REVENGE TRADES</span>
          <p className="text-xl font-bold font-mono text-white">
            {records.filter((r) => r.revenge_trade).length} Recorded
          </p>
          <p className="text-[10px] text-slate-500">Impulse breaches</p>
        </Card>

        <Card className="p-4 space-y-1.5 border-slate-800 bg-slate-900/90">
          <span className="text-[11px] font-semibold text-slate-400">JOURNAL ENTRIES</span>
          <p className="text-xl font-bold font-mono text-amber-400">{journalEntries.length} Days</p>
          <p className="text-[10px] text-slate-500">Reflective records</p>
        </Card>
      </div>

      {/* Daily Emotion & Reflection Form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 p-5 border-slate-800 bg-slate-900/90 space-y-5">
          <CardHeader className="pb-2 border-b-0 mb-1">
            <CardTitle>
              <Brain className="h-5 w-5 text-indigo-400" /> Log Session Psychology
            </CardTitle>
            <p className="text-xs text-slate-400">
              Audit emotional state before market open and post-session reflection
            </p>
          </CardHeader>

          <form onSubmit={handleSavePsychology} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Date"
                type="date"
                value={entryDate}
                onChange={(e) => setEntryDate(e.target.value)}
              />
              <Select
                label="Pre-Market State of Mind"
                value={moodBefore}
                onChange={(e) => setMoodBefore(e.target.value as any)}
              >
                <option value="confident">Confident & Focused</option>
                <option value="neutral">Neutral & Objective</option>
                <option value="anxious">Anxious / Hesitant</option>
                <option value="excited">Excited / Overconfident</option>
                <option value="fearful">Fearful of Losses</option>
                <option value="distracted">Distracted / Fatigue</option>
              </Select>
              <Select
                label="Post-Session Emotion"
                value={moodAfter}
                onChange={(e) => setMoodAfter(e.target.value as any)}
              >
                <option value="calm">Calm & In Control</option>
                <option value="satisfied">Satisfied with Execution</option>
                <option value="frustrated">Frustrated</option>
                <option value="euphoric">Euphoric</option>
                <option value="regretful">Regretful (Missed Plan)</option>
                <option value="relieved">Relieved</option>
              </Select>
            </div>

            {/* Slider Bars 1-10 */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="space-y-1.5 p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Confidence</span>
                  <span className="font-mono font-bold text-white">{confidence} / 10</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={confidence}
                  onChange={(e) => setConfidence(Number(e.target.value))}
                  className="w-full accent-blue-500"
                />
              </div>

              <div className="space-y-1.5 p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">FOMO Urge</span>
                  <span className="font-mono font-bold text-amber-400">{fomo} / 10</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={fomo}
                  onChange={(e) => setFomo(Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>

              <div className="space-y-1.5 p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Discipline Level</span>
                  <span className="font-mono font-bold text-emerald-400">{discipline} / 10</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={discipline}
                  onChange={(e) => setDiscipline(Number(e.target.value))}
                  className="w-full accent-emerald-500"
                />
              </div>
            </div>

            {/* Checkbox Red Flags */}
            <div className="flex flex-wrap gap-4 pt-1">
              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={revengeTrade}
                  onChange={(e) => setRevengeTrade(e.target.checked)}
                  className="rounded border-slate-700 text-loss h-4 w-4 bg-slate-900"
                />
                <span>Revenge trade attempted</span>
              </label>
              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={overtraded}
                  onChange={(e) => setOvertraded(e.target.checked)}
                  className="rounded border-slate-700 text-amber-500 h-4 w-4 bg-slate-900"
                />
                <span>Overtraded beyond daily limit</span>
              </label>
            </div>

            {/* Reflection Text */}
            <div className="space-y-1.5 pt-2">
              <label className="text-xs font-medium text-slate-300">Session Journal Entry</label>
              <textarea
                rows={4}
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                placeholder="What emotional challenges did you face today? Did you exit early out of fear or hold through your target?"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs text-slate-100 placeholder:text-slate-500"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              {savedSuccess ? (
                <span className="text-xs text-emerald-400 flex items-center gap-1 font-semibold">
                  <CheckCircle2 className="h-4 w-4" /> Psychology entry saved!
                </span>
              ) : <div />}

              <Button type="submit" variant="primary" size="sm" className="font-semibold">
                <Save className="h-3.5 w-3.5 mr-1.5" /> Save Reflection
              </Button>
            </div>
          </form>
        </Card>

        {/* Recent Reflections Feed (1 col) */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-slate-200">Past Psychology Audits</h3>
          {records.slice(0, 4).map((rec) => (
            <Card key={rec.id} className="p-4 border-slate-800 bg-slate-900/90 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono text-slate-400">
                  {new Date(rec.entry_date).toLocaleDateString()}
                </span>
                <Badge variant={rec.discipline_level >= 8 ? 'profit' : 'warning'} size="sm">
                  Discipline: {rec.discipline_level}/10
                </Badge>
              </div>
              <p className="text-xs text-slate-300 italic leading-relaxed">
                "{rec.daily_reflection || 'Discipline upheld during executions.'}"
              </p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};
