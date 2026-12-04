import { create } from 'zustand';
import { PsychologyRecord, JournalEntry } from '../types/database.types';
import { scheduleExcelSync, STORAGE_KEYS } from '../lib/excelDb';

interface PsychologyState {
  records: PsychologyRecord[];
  journalEntries: JournalEntry[];
  reloadFromStorage: () => void;
  addPsychologyRecord: (data: Omit<PsychologyRecord, 'id' | 'user_id' | 'created_at'>) => void;
  saveJournalEntry: (data: Omit<JournalEntry, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => void;
  getEntryByDate: (date: string) => JournalEntry | undefined;
}

const SEED_PSYCHOLOGY: PsychologyRecord[] = [
  {
    id: 'psy_01',
    user_id: 'usr_default_demo_01',
    entry_date: '2026-02-10',
    mood_before: 'confident',
    mood_after: 'satisfied',
    confidence_level: 8,
    fear_level: 2,
    greed_level: 3,
    fomo_level: 1,
    stress_level: 2,
    discipline_level: 9,
    revenge_trade: false,
    overtraded: false,
    rule_violations: [],
    daily_reflection: 'Waited patiently for morning volatility to settle. Executed breakout with conviction.',
    created_at: '2026-02-10T16:00:00Z',
  },
  {
    id: 'psy_02',
    user_id: 'usr_default_demo_01',
    entry_date: '2026-02-12',
    mood_before: 'anxious',
    mood_after: 'frustrated',
    confidence_level: 5,
    fear_level: 6,
    greed_level: 4,
    fomo_level: 7,
    stress_level: 7,
    discipline_level: 6,
    revenge_trade: false,
    overtraded: true,
    rule_violations: ['Counter-trend fade during high momentum'],
    daily_reflection: 'Felt slight FOMO after missing the first leg of TSLA. Tried to short the top and got stopped out.',
    created_at: '2026-02-12T16:00:00Z',
  },
];

const SEED_JOURNAL: JournalEntry[] = [
  {
    id: 'jnl_01',
    user_id: 'usr_default_demo_01',
    date: '2026-02-10',
    title: 'Flawless Execution on Tech Breakouts',
    content: 'All rules followed today. NVDA trade respected technical levels. Kept risk strict at 1%.',
    daily_discipline_score: 95,
    market_sentiment: 'bullish',
    key_lessons: 'Patience in the first 15 minutes prevents chop.',
    plan_for_tomorrow: 'Watch CPI release before entering any index options.',
    created_at: '2026-02-10T16:30:00Z',
    updated_at: '2026-02-10T16:30:00Z',
  },
];

export const usePsychologyStore = create<PsychologyState>((set, get) => {
  const savedPsych = localStorage.getItem(STORAGE_KEYS.PSYCHOLOGY);
  const savedJnl = localStorage.getItem(STORAGE_KEYS.JOURNAL);
  if (!savedPsych) localStorage.setItem(STORAGE_KEYS.PSYCHOLOGY, JSON.stringify(SEED_PSYCHOLOGY));
  if (!savedJnl) localStorage.setItem(STORAGE_KEYS.JOURNAL, JSON.stringify(SEED_JOURNAL));

  return {
    records: savedPsych ? JSON.parse(savedPsych) : SEED_PSYCHOLOGY,
    journalEntries: savedJnl ? JSON.parse(savedJnl) : SEED_JOURNAL,

    reloadFromStorage: () => {
      const sp = localStorage.getItem(STORAGE_KEYS.PSYCHOLOGY);
      const sj = localStorage.getItem(STORAGE_KEYS.JOURNAL);
      set({
        records: sp ? JSON.parse(sp) : SEED_PSYCHOLOGY,
        journalEntries: sj ? JSON.parse(sj) : SEED_JOURNAL,
      });
    },

    addPsychologyRecord: (data) => {
      const newRec: PsychologyRecord = {
        id: 'psy_' + Date.now(),
        user_id: 'usr_default_demo_01',
        ...data,
        created_at: new Date().toISOString(),
      };
      const updated = [newRec, ...get().records];
      localStorage.setItem(STORAGE_KEYS.PSYCHOLOGY, JSON.stringify(updated));
      set({ records: updated });
      scheduleExcelSync();
    },

    saveJournalEntry: (data) => {
      const existing = get().journalEntries.find((j) => j.date === data.date);
      let updated: JournalEntry[];

      if (existing) {
        updated = get().journalEntries.map((j) =>
          j.date === data.date ? { ...j, ...data, updated_at: new Date().toISOString() } : j
        );
      } else {
        const newEntry: JournalEntry = {
          id: 'jnl_' + Date.now(),
          user_id: 'usr_default_demo_01',
          ...data,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        updated = [newEntry, ...get().journalEntries];
      }

      localStorage.setItem(STORAGE_KEYS.JOURNAL, JSON.stringify(updated));
      set({ journalEntries: updated });
      scheduleExcelSync();
    },

    getEntryByDate: (date: string) => {
      return get().journalEntries.find((j) => j.date === date);
    },
  };
});
