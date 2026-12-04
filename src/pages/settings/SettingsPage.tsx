import React, { useEffect, useRef, useState } from 'react';
import {
  FileSpreadsheet,
  Download,
  Upload,
  RefreshCw,
  FolderSync,
  CheckCircle2,
  User,
  Save,
} from 'lucide-react';
import { Card, CardTitle, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { useAuthStore } from '../../store/authStore';
import { useAccountStore } from '../../store/accountStore';
import { useTradeStore } from '../../store/tradeStore';
import { useWatchlistStore, useGoalStore, useBacktestStore } from '../../store/watchlistStore';
import { usePsychologyStore } from '../../store/psychologyStore';
import { usePortfolioStore } from '../../store/portfolioStore';
import {
  getExcelSyncStatus,
  subscribeExcelSyncStatus,
  syncAllToExcelNow,
  downloadFullExcelWorkbook,
  importFullExcelWorkbook,
  linkCustomExcelFile,
  readSnapshotFromStorage,
} from '../../lib/excelDb';

export const SettingsPage: React.FC = () => {
  const { profile, updateProfile, initialize } = useAuthStore();
  const { fetchAccounts } = useAccountStore();
  const { fetchTrades, fetchStrategies } = useTradeStore();
  const reloadWatchlist = useWatchlistStore((s) => s.reloadFromStorage);
  const reloadGoals = useGoalStore((s) => s.reloadFromStorage);
  const reloadBacktests = useBacktestStore((s) => s.reloadFromStorage);
  const reloadPsychology = usePsychologyStore((s) => s.reloadFromStorage);
  const reloadPortfolio = usePortfolioStore((s) => s.reloadFromStorage);

  const [displayName, setDisplayName] = useState(profile?.display_name || 'Alex Trader');
  const [baseCurrency, setBaseCurrency] = useState(profile?.base_currency || 'USD');
  const [timezone, setTimezone] = useState(profile?.timezone || 'America/New_York');
  const [riskPct, setRiskPct] = useState(profile?.risk_per_trade_pct || 1.0);
  const [savedProfileSuccess, setSavedProfileSuccess] = useState(false);

  const [excelStatus, setExcelStatus] = useState(() => getExcelSyncStatus());
  const [snapshot, setSnapshot] = useState(() => readSnapshotFromStorage());
  const [excelNotice, setExcelNotice] = useState<string | null>(null);
  const [excelError, setExcelError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return subscribeExcelSyncStatus((status) => {
      setExcelStatus(status);
      setSnapshot(readSnapshotFromStorage());
    });
  }, []);

  const refreshAllStores = async () => {
    await initialize();
    await fetchAccounts();
    await fetchTrades();
    await fetchStrategies();
    reloadWatchlist();
    reloadGoals();
    reloadBacktests();
    reloadPsychology();
    reloadPortfolio();
    setSnapshot(readSnapshotFromStorage());
  };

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

  const handleSyncNow = async () => {
    setExcelError(null);
    await syncAllToExcelNow();
    setSnapshot(readSnapshotFromStorage());
    setExcelNotice('All 10 sheets synced to Excel workbook.');
    setTimeout(() => setExcelNotice(null), 3500);
  };

  const handleDownloadWorkbook = () => {
    downloadFullExcelWorkbook();
    setExcelNotice('Downloaded full multi-sheet .xlsx workbook.');
    setTimeout(() => setExcelNotice(null), 3500);
  };

  const handleImportWorkbook = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setExcelError(null);
      await importFullExcelWorkbook(file);
      await refreshAllStores();
      setExcelNotice(`Restored database from ${file.name} and synced stores.`);
      setTimeout(() => setExcelNotice(null), 4000);
    } catch (err: any) {
      setExcelError(err?.message || 'Failed to parse Excel workbook.');
    } finally {
      e.target.value = '';
    }
  };

  const handleLinkFile = async () => {
    try {
      setExcelError(null);
      const name = await linkCustomExcelFile();
      if (name) {
        setExcelNotice(`Linked live Excel file: ${name}`);
        setTimeout(() => setExcelNotice(null), 4000);
      }
    } catch (err: any) {
      setExcelError(err?.message || 'Could not link local Excel file.');
    }
  };

  const sheetCounts = [
    { name: 'Profile', count: snapshot.profile ? 1 : 0 },
    { name: 'Accounts', count: snapshot.accounts.length },
    { name: 'Trades', count: snapshot.trades.length },
    { name: 'Strategies', count: snapshot.strategies.length },
    { name: 'Watchlist', count: snapshot.watchlist.length },
    { name: 'Psychology', count: snapshot.psychology.length },
    { name: 'Journal_Entries', count: snapshot.journalEntries.length },
    { name: 'Holdings', count: snapshot.holdings.length },
    { name: 'Goals', count: snapshot.goals.length },
    { name: 'Backtests', count: snapshot.backtests.length },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
          Platform Settings & Excel Database
        </h1>
        <p className="text-xs text-slate-600">
          Manage your trader preferences and full multi-sheet Excel (.xlsx) database storage
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Profile & Risk Settings */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-5 space-y-5">
            <CardHeader className="pb-2 border-b-0 mb-1">
              <CardTitle>
                <User className="h-5 w-5 text-blue-600" /> Trader Profile & Preferences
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
                  <span className="text-xs text-emerald-600 flex items-center gap-1 font-semibold">
                    <CheckCircle2 className="h-4 w-4" /> Preferences saved!
                  </span>
                ) : <div />}

                <Button type="submit" variant="primary" size="sm">
                  <Save className="h-3.5 w-3.5 mr-1" /> Save Changes
                </Button>
              </div>
            </form>
          </Card>

          {/* Excel Workbook (.xlsx) Database Manager */}
          <Card className="p-5 space-y-4">
            <CardHeader className="pb-2 border-b-0 mb-1">
              <CardTitle>
                <FileSpreadsheet className="h-5 w-5 text-emerald-600" /> Excel Workbook Database (.xlsx)
              </CardTitle>
              <p className="text-xs text-slate-500">
                Every trade, account, watchlist item, strategy, goal, holding, backtest, and journal entry is automatically stored in an Excel workbook.
              </p>
            </CardHeader>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {sheetCounts.map((s) => (
                <div
                  key={s.name}
                  className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between"
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 truncate">
                    {s.name}
                  </span>
                  <span className="text-base font-extrabold text-slate-900 mt-0.5">{s.count}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <Button type="button" variant="primary" size="sm" onClick={handleDownloadWorkbook}>
                <Download className="h-3.5 w-3.5 mr-1.5" /> Download .xlsx Backup
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-3.5 w-3.5 mr-1.5" /> Restore from .xlsx
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls"
                className="hidden"
                onChange={handleImportWorkbook}
              />
              <Button type="button" variant="outline" size="sm" onClick={handleLinkFile}>
                <FolderSync className="h-3.5 w-3.5 mr-1.5" /> Link PC Excel File
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={handleSyncNow}>
                <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${excelStatus.isSyncing ? 'animate-spin' : ''}`} />
                Sync Now
              </Button>
            </div>

            {excelNotice && (
              <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-700 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" /> {excelNotice}
              </div>
            )}
            {excelError && (
              <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                {excelError}
              </div>
            )}
          </Card>
        </div>

        {/* Right 1 Col: Active Excel Engine Status */}
        <div className="space-y-6">
          <Card className="p-5 space-y-4">
            <CardTitle>Active Storage Engine</CardTitle>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-2">
              <div className="flex justify-center">
                {excelStatus.mode === 'disk_excel' ? (
                  <Badge variant="profit" size="md">
                    EXCEL DISK AUTO-SYNC
                  </Badge>
                ) : (
                  <Badge variant="warning" size="md">
                    EXCEL WORKBOOK CACHE
                  </Badge>
                )}
              </div>
              <p className="text-xs text-slate-700 font-medium">
                {excelStatus.mode === 'disk_excel'
                  ? `Automatically saving all 10 worksheets directly to ${excelStatus.filePath}`
                  : excelStatus.linkedFileName
                    ? `Live-synced to local Excel file: ${excelStatus.linkedFileName}`
                    : 'Stored locally with instant .xlsx download, restore, and PC file linking.'}
              </p>
            </div>

            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex items-center justify-between gap-2">
                <span>Workbook File:</span>
                <span className="font-mono font-semibold text-slate-900 truncate max-w-[170px]" title={excelStatus.filePath}>
                  {excelStatus.linkedFileName || excelStatus.filePath}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Worksheets:</span>
                <span className="font-bold text-emerald-600">10 SHEETS</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Last Excel Save:</span>
                <span className="font-semibold text-slate-900">
                  {excelStatus.lastSavedAt ? new Date(excelStatus.lastSavedAt).toLocaleTimeString() : 'Ready'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Financial Precision:</span>
                <span className="font-bold text-slate-900">Decimal.js 28-pt</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
