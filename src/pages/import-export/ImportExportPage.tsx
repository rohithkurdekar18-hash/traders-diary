import React, { useRef, useState } from 'react';
import {
  Upload,
  Download,
  FileSpreadsheet,
  FileText,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Database,
} from 'lucide-react';
import Papa from 'papaparse';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Card, CardTitle, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { useAuthStore } from '../../store/authStore';
import { useTradeStore } from '../../store/tradeStore';
import { useAccountStore } from '../../store/accountStore';
import { useWatchlistStore, useGoalStore, useBacktestStore } from '../../store/watchlistStore';
import { usePsychologyStore } from '../../store/psychologyStore';
import { usePortfolioStore } from '../../store/portfolioStore';
import { downloadFullExcelWorkbook, importFullExcelWorkbook } from '../../lib/excelDb';
import { Trade } from '../../types/database.types';
import { formatCurrency, formatPercent } from '../../lib/utils';

export const ImportExportPage: React.FC = () => {
  const { initialize } = useAuthStore();
  const { trades, addTrade, getPortfolioKpis, fetchTrades, fetchStrategies } = useTradeStore();
  const { accounts, fetchAccounts } = useAccountStore();
  const reloadWatchlist = useWatchlistStore((s) => s.reloadFromStorage);
  const reloadGoals = useGoalStore((s) => s.reloadFromStorage);
  const reloadBacktests = useBacktestStore((s) => s.reloadFromStorage);
  const reloadPsychology = usePsychologyStore((s) => s.reloadFromStorage);
  const reloadPortfolio = usePortfolioStore((s) => s.reloadFromStorage);
  const kpis = getPortfolioKpis();

  const excelFileInputRef = useRef<HTMLInputElement>(null);
  const [excelRestoreMsg, setExcelRestoreMsg] = useState<string | null>(null);
  const [excelRestoreErr, setExcelRestoreErr] = useState<string | null>(null);

  // Import workflow states
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<any[]>([]);
  const [previewColumns, setPreviewColumns] = useState<string[]>([]);
  const [columnMapping, setColumnMapping] = useState<Record<string, string>>({
    symbol: '',
    entry_date: '',
    entry_price: '',
    exit_price: '',
    quantity: '',
    direction: '',
  });
  const [isImporting, setIsImporting] = useState(false);
  const [importSuccessCount, setImportSuccessCount] = useState<number | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFile = e.target.files?.[0];
    if (!uploadedFile) return;

    setFile(uploadedFile);
    Papa.parse(uploadedFile, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.data && results.data.length > 0) {
          setParsedData(results.data);
          const cols = Object.keys(results.data[0] as object);
          setPreviewColumns(cols);

          // Auto-detect matching columns
          const autoMap: Record<string, string> = {
            symbol: cols.find((c) => /symbol|ticker|instrument/i.test(c)) || '',
            entry_date: cols.find((c) => /entry.*date|date|time/i.test(c)) || '',
            entry_price: cols.find((c) => /entry.*price|buy.*price|price/i.test(c)) || '',
            exit_price: cols.find((c) => /exit.*price|sell.*price/i.test(c)) || '',
            quantity: cols.find((c) => /quantity|qty|shares|size/i.test(c)) || '',
            direction: cols.find((c) => /direction|type|side/i.test(c)) || '',
          };
          setColumnMapping(autoMap);
        }
      },
    });
  };

  const handleExecuteImport = async () => {
    if (!columnMapping.symbol || !columnMapping.entry_price || !columnMapping.quantity) {
      alert('Please map at least Symbol, Entry Price, and Quantity.');
      return;
    }

    setIsImporting(true);
    let count = 0;

    for (const row of parsedData) {
      const sym = row[columnMapping.symbol];
      const entryPrice = parseFloat(row[columnMapping.entry_price]);
      const qty = parseFloat(row[columnMapping.quantity]);
      if (!sym || isNaN(entryPrice) || isNaN(qty)) continue;

      const exitPrice = columnMapping.exit_price && row[columnMapping.exit_price]
        ? parseFloat(row[columnMapping.exit_price])
        : undefined;

      const directionRaw = columnMapping.direction ? String(row[columnMapping.direction]).toLowerCase() : 'long';
      const direction = directionRaw.includes('short') || directionRaw.includes('sell') ? 'short' : 'long';

      const entryDateRaw = columnMapping.entry_date && row[columnMapping.entry_date]
        ? new Date(row[columnMapping.entry_date]).toISOString()
        : new Date().toISOString();

      await addTrade({
        account_id: accounts[0]?.id || 'acc_ibkr_01',
        symbol: String(sym).toUpperCase(),
        market: 'stocks',
        trading_style: 'intraday',
        direction,
        entry_date: entryDateRaw,
        entry_price: entryPrice,
        exit_price: !isNaN(exitPrice as number) ? exitPrice : undefined,
        quantity: qty,
        contract_multiplier: 1,
        brokerage_fee: 1.0,
        other_charges: 0.5,
        notes: `Imported via CSV (${file?.name})`,
      });
      count++;
    }

    setIsImporting(false);
    setImportSuccessCount(count);
    setParsedData([]);
    setFile(null);
  };

  const handleExportCsv = () => {
    const exportData = trades.map((t) => ({
      Trade_ID: t.trade_number,
      Symbol: t.symbol,
      Market: t.market,
      Direction: t.direction,
      Status: t.status,
      Entry_Date: t.entry_date,
      Exit_Date: t.exit_date || '',
      Entry_Price: t.entry_price,
      Exit_Price: t.exit_price || '',
      Quantity: t.quantity,
      Gross_PNL: t.gross_pnl,
      Brokerage: t.brokerage_fee,
      Net_PNL: t.net_pnl,
      Return_Pct: t.pnl_percentage,
      R_Multiple: t.actual_r_multiple || '',
      Notes: t.notes || '',
    }));

    const csv = Papa.unparse(exportData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `traders_diary_all_trades_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportPdfReport = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("TRADER'S DIARY — Performance Summary Report", 14, 22);

    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);
    doc.text(`Total Recorded Trades: ${trades.length} | Net P&L: ${formatCurrency(kpis.totalNetPnl)} | Win Rate: ${kpis.winRate}%`, 14, 36);

    const tableRows = trades.map((t) => [
      `#${t.trade_number}`,
      new Date(t.entry_date).toLocaleDateString(),
      t.symbol,
      t.market.toUpperCase(),
      t.direction.toUpperCase(),
      `$${t.entry_price.toFixed(2)}`,
      t.exit_price ? `$${t.exit_price.toFixed(2)}` : 'Open',
      formatCurrency(t.net_pnl),
      t.status.toUpperCase(),
    ]);

    autoTable(doc, {
      head: [['ID', 'Date', 'Symbol', 'Market', 'Dir', 'Entry', 'Exit', 'Net P&L', 'Status']],
      body: tableRows,
      startY: 44,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [37, 99, 235] },
    });

    doc.save(`traders_diary_report_${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
          Import & Export Center
        </h1>
        <p className="text-xs text-slate-600">
          Seamlessly ingest broker trade logs and generate institutional audit reports
        </p>
      </div>

      {importSuccessCount !== null && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2 font-medium">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>Successfully imported {importSuccessCount} trades into your active journal!</span>
        </div>
      )}

      {/* CSV Import Flow */}
      <Card className="p-5 space-y-5">
        <CardHeader className="pb-2 border-b-0 mb-1">
          <CardTitle>
            <Upload className="h-5 w-5 text-blue-600" /> Multi-Step CSV Broker Import
          </CardTitle>
          <p className="text-xs text-slate-500">
            Upload CSV exports from Interactive Brokers, Zerodha, Thinkorswim, TradingView, or custom templates.
          </p>
        </CardHeader>

        <div className="p-6 rounded-2xl border-2 border-dashed border-slate-300 bg-sky-50/40 text-center space-y-3">
          <FileSpreadsheet className="h-10 w-10 text-blue-500 mx-auto" />
          <div>
            <label className="cursor-pointer">
              <span className="text-sm font-bold text-blue-600 hover:underline">
                Choose CSV File
              </span>
              <input type="file" accept=".csv" onChange={handleFileUpload} className="hidden" />
            </label>
            <p className="text-xs text-slate-500 mt-1">Supports standard broker exports</p>
          </div>
          {file && (
            <p className="text-xs text-emerald-600 font-mono font-bold">
              Selected: {file.name} ({parsedData.length} records detected)
            </p>
          )}
        </div>

        {/* Column Mapping Step */}
        {parsedData.length > 0 && (
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Step 2: Map CSV Columns
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <Select
                label="Symbol / Ticker"
                value={columnMapping.symbol}
                onChange={(e) => setColumnMapping({ ...columnMapping, symbol: e.target.value })}
              >
                <option value="">Select Column</option>
                {previewColumns.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </Select>

              <Select
                label="Entry Price"
                value={columnMapping.entry_price}
                onChange={(e) => setColumnMapping({ ...columnMapping, entry_price: e.target.value })}
              >
                <option value="">Select Column</option>
                {previewColumns.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </Select>

              <Select
                label="Quantity / Size"
                value={columnMapping.quantity}
                onChange={(e) => setColumnMapping({ ...columnMapping, quantity: e.target.value })}
              >
                <option value="">Select Column</option>
                {previewColumns.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </Select>

              <Select
                label="Exit Price (Optional)"
                value={columnMapping.exit_price}
                onChange={(e) => setColumnMapping({ ...columnMapping, exit_price: e.target.value })}
              >
                <option value="">Select Column</option>
                {previewColumns.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </Select>

              <Select
                label="Direction / Side"
                value={columnMapping.direction}
                onChange={(e) => setColumnMapping({ ...columnMapping, direction: e.target.value })}
              >
                <option value="">Select Column</option>
                {previewColumns.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </Select>

              <Select
                label="Execution Date"
                value={columnMapping.entry_date}
                onChange={(e) => setColumnMapping({ ...columnMapping, entry_date: e.target.value })}
              >
                <option value="">Select Column</option>
                {previewColumns.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </Select>
            </div>

            <div className="flex justify-end pt-2">
              <Button
                variant="profit"
                size="sm"
                onClick={handleExecuteImport}
                isLoading={isImporting}
                className="font-semibold text-xs"
              >
                Confirm & Import {parsedData.length} Trades <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Export Section */}
      <Card className="p-5 space-y-4">
        <CardHeader className="pb-2 border-b-0 mb-1">
          <CardTitle>
            <Download className="h-5 w-5 text-emerald-600" /> Export Data & Reports
          </CardTitle>
          <p className="text-xs text-slate-500">Download formatted CSV datasets or high-fidelity PDF performance audits.</p>
        </CardHeader>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-slate-900">Full Trade Journal (CSV)</h4>
              <p className="text-xs text-slate-500 mt-0.5">All executions, R-multiples, and financial metrics</p>
            </div>
            <Button variant="outline" size="sm" onClick={handleExportCsv} className="text-xs">
              <Download className="h-3.5 w-3.5 mr-1" /> Export CSV
            </Button>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-slate-900">Performance Audit Report (PDF)</h4>
              <p className="text-xs text-slate-500 mt-0.5">Formatted executive summary with KPI metrics</p>
            </div>
            <Button variant="primary" size="sm" onClick={handleExportPdfReport} className="text-xs font-semibold">
              <FileText className="h-3.5 w-3.5 mr-1" /> Generate PDF
            </Button>
          </div>
        </div>
      </Card>

      {/* Full Multi-Sheet Excel Database Backup & Restore */}
      <Card className="p-5 space-y-4">
        <CardHeader className="pb-2 border-b-0 mb-1">
          <CardTitle>
            <FileSpreadsheet className="h-5 w-5 text-emerald-600" /> Full Multi-Sheet Excel Database (.xlsx)
          </CardTitle>
          <p className="text-xs text-slate-500">
            Export or restore your entire Trader&apos;s Diary database across all 10 worksheets (Trades, Accounts, Watchlist, Strategies, Psychology, Journal, Portfolio, Goals, Backtests, Profile).
          </p>
        </CardHeader>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 flex items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-bold text-slate-900">Export Full Excel Workbook</h4>
              <p className="text-xs text-slate-600 mt-0.5">Downloads Traders_Diary_Database.xlsx with all 10 sheets</p>
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                downloadFullExcelWorkbook();
                setExcelRestoreErr(null);
                setExcelRestoreMsg('Downloaded Traders_Diary_Database.xlsx');
                setTimeout(() => setExcelRestoreMsg(null), 3500);
              }}
              className="text-xs font-semibold shrink-0"
            >
              <Download className="h-3.5 w-3.5 mr-1" /> Download .xlsx
            </Button>
          </div>

          <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 flex items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-bold text-slate-900">Restore From Excel Workbook</h4>
              <p className="text-xs text-slate-600 mt-0.5">Load a saved .xlsx workbook and sync all app records</p>
            </div>
            <div>
              <input
                ref={excelFileInputRef}
                type="file"
                accept=".xlsx,.xls"
                className="hidden"
                onChange={async (e) => {
                  const uploaded = e.target.files?.[0];
                  if (!uploaded) return;
                  try {
                    setExcelRestoreErr(null);
                    await importFullExcelWorkbook(uploaded);
                    await initialize();
                    await fetchAccounts();
                    await fetchTrades();
                    await fetchStrategies();
                    reloadWatchlist();
                    reloadGoals();
                    reloadBacktests();
                    reloadPsychology();
                    reloadPortfolio();
                    setExcelRestoreMsg(`Restored full Excel database from ${uploaded.name}`);
                    setTimeout(() => setExcelRestoreMsg(null), 4000);
                  } catch (err: any) {
                    setExcelRestoreErr(err?.message || 'Could not read Excel workbook.');
                  } finally {
                    e.target.value = '';
                  }
                }}
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => excelFileInputRef.current?.click()}
                className="text-xs font-semibold shrink-0"
              >
                <Upload className="h-3.5 w-3.5 mr-1" /> Restore .xlsx
              </Button>
            </div>
          </div>
        </div>

        {excelRestoreMsg && (
          <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-700 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" /> {excelRestoreMsg}
          </div>
        )}
        {excelRestoreErr && (
          <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" /> {excelRestoreErr}
          </div>
        )}
      </Card>
    </div>
  );
};
