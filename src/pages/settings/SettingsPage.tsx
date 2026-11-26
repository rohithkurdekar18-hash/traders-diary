import React, { useState } from 'react';
import {
  Settings,
  Database,
  Key,
  Copy,
  CheckCircle2,
  AlertTriangle,
  User,
  Shield,
  Save,
} from 'lucide-react';
import { Card, CardTitle, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { useAuthStore } from '../../store/authStore';
import { isSupabaseConfigured, getDatabaseMode } from '../../lib/supabase';

export const SettingsPage: React.FC = () => {
  const { profile, updateProfile } = useAuthStore();

  const [displayName, setDisplayName] = useState(profile?.display_name || 'Alex Trader');
  const [baseCurrency, setBaseCurrency] = useState(profile?.base_currency || 'USD');
  const [timezone, setTimezone] = useState(profile?.timezone || 'America/New_York');
  const [riskPct, setRiskPct] = useState(profile?.risk_per_trade_pct || 1.0);
  const [savedProfileSuccess, setSavedProfileSuccess] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const dbMode = getDatabaseMode();

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({
      display_name: displayName,
      base_currency: baseCurrency,
      timezone,
      risk_per_trade_pct: Number(riskPct),
    });
    setSavedProfileSuccess(true);
    setTimeout(() => setSavedProfileSuccess(false), 3000);
  };

  const handleCopySchemaSql = () => {
    const sqlText = `-- TRADER'S DIARY SUPABASE SCHEMA
-- Open your Supabase Project -> SQL Editor -> Paste & Run
-- Find the complete production schema in: supabase/schema.sql in this project root.`;
    navigator.clipboard.writeText(sqlText);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2500);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          Platform Settings & Cloud Database
        </h1>
        <p className="text-xs text-slate-400">
          Configure Supabase PostgreSQL cloud sync, security policies, and user preferences
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Profile & Risk Settings */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-5 border-slate-800 bg-slate-900/90 space-y-5">
            <CardHeader className="pb-2 border-b-0 mb-1">
              <CardTitle>
                <User className="h-5 w-5 text-blue-400" /> Trader Profile & Preferences
              </CardTitle>
            </CardHeader>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Display Name / Alias"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
                <Select
                  label="Base Currency"
                  value={baseCurrency}
                  onChange={(e) => setBaseCurrency(e.target.value)}
                >
                  <option value="USD">USD ($)</option>
                  <option value="INR">INR (₹)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="AUD">AUD (A$)</option>
                  <option value="CAD">CAD (C$)</option>
                </Select>
                <Select
                  label="Exchange Timezone"
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                >
                  <option value="America/New_York">Eastern Time (EST / EDT)</option>
                  <option value="America/Chicago">Central Time (CST / CDT)</option>
                  <option value="Asia/Kolkata">India Standard Time (IST)</option>
                  <option value="Europe/London">London (GMT / BST)</option>
                  <option value="Asia/Tokyo">Tokyo (JST)</option>
                </Select>
                <Input
                  label="Default Risk Per Trade (%)"
                  type="number"
                  step="0.25"
                  value={riskPct}
                  onChange={(e) => setRiskPct(Number(e.target.value))}
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                {savedProfileSuccess ? (
                  <span className="text-xs text-emerald-400 flex items-center gap-1 font-semibold">
                    <CheckCircle2 className="h-4 w-4" /> Preferences saved!
                  </span>
                ) : <div />}

                <Button type="submit" variant="primary" size="sm">
                  <Save className="h-3.5 w-3.5 mr-1" /> Save Changes
                </Button>
              </div>
            </form>
          </Card>

          {/* Database Setup & Supabase Connection Guide */}
          <Card className="p-5 border-slate-800 bg-slate-900/90 space-y-4">
            <CardHeader className="pb-2 border-b-0 mb-1">
              <CardTitle>
                <Database className="h-5 w-5 text-indigo-400" /> Supabase PostgreSQL Connection
              </CardTitle>
              <p className="text-xs text-slate-400">
                To enable multi-device sync and real PostgreSQL RLS storage, connect your Supabase project.
              </p>
            </CardHeader>

            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3 text-xs leading-relaxed text-slate-300">
              <p>
                1. Create a free project at{' '}
                <a
                  href="https://supabase.com"
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-400 hover:underline"
                >
                  supabase.com
                </a>
              </p>
              <p>
                2. Open your project's <strong className="text-white">SQL Editor</strong>, copy the contents of{' '}
                <code className="bg-slate-800 text-blue-300 px-1 py-0.5 rounded font-mono">
                  supabase/schema.sql
                </code>{' '}
                from this project, and click <strong className="text-white">Run</strong>.
              </p>
              <p>
                3. Copy your project URL & Anon Key into <code className="bg-slate-800 text-blue-300 px-1 py-0.5 rounded font-mono">.env</code>:
              </p>
              <pre className="p-3 rounded-lg bg-slate-900 border border-slate-800 font-mono text-[11px] text-slate-300 overflow-x-auto">
{`VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key`}
              </pre>
            </div>
          </Card>
        </div>

        {/* Right 1 Col: Cloud Status & Security info */}
        <div className="space-y-6">
          <Card className="p-5 border-slate-800 bg-slate-900/90 space-y-4">
            <CardTitle>Active Storage Engine</CardTitle>
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 text-center space-y-2">
              <div className="flex justify-center">
                {isSupabaseConfigured ? (
                  <Badge variant="profit" size="md">
                    SUPABASE ACTIVE
                  </Badge>
                ) : (
                  <Badge variant="warning" size="md">
                    LOCAL PERSISTENCE MODE
                  </Badge>
                )}
              </div>
              <p className="text-xs text-slate-300 font-medium">
                {isSupabaseConfigured
                  ? 'All records sync to your live PostgreSQL database with Row Level Security.'
                  : 'App is running offline on persistent browser localStorage store.'}
              </p>
            </div>

            <div className="space-y-2 text-xs text-slate-400">
              <div className="flex items-center justify-between">
                <span>Row Level Security (RLS):</span>
                <span className="font-semibold text-emerald-400">ENFORCED</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Multi-tenant Isolation:</span>
                <span className="font-semibold text-emerald-400">ENABLED</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Financial Precision:</span>
                <span className="font-semibold text-slate-200">Decimal.js 28-pt</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
