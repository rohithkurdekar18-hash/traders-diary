# TRADER'S DIARY

> "Trade with a plan. Track every decision. Understand your performance."

A full-stack, responsive, fintech SaaS trading journal and performance analytics platform engineered for beginner and professional traders alike.

---

## 🌟 Key Features

### 1. Financial Calculation Engine
- **Precise Decimal Arithmetic**: Powered by `Decimal.js` (28-point precision) to eliminate JavaScript floating point inaccuracies.
- **Strict Formula Integrity**:
  - Long & Short Net P&L calculations factoring in brokerage fees, exchange charges, and contract multipliers.
  - Potential Reward, Initial Risk, and Planned Risk-to-Reward (R:R) ratios.
  - Realized R-Multiple ($R = \text{Net PnL} / \text{Initial Risk}$).
  - Portfolio Expectancy, Profit Factor, Average Win vs Average Loss, and Win Rate.
  - High-precision Maximum Drawdown and Recovery Factor.
  - Market specific models: Equities, Options (with Greeks & Multipliers), Futures, Forex, and Crypto.

### 2. Multi-Market Dynamic Add Trade
- Real-time live P&L and risk calculation preview while typing.
- Dynamic market-specific form fields:
  - **Options**: Strike, Expiry, Option Type (Call/Put), Greeks (Delta).
  - **Futures**: Multipliers, Margin requirements.
  - **Forex**: Leverages, Pips.
  - **Crypto**: Funding rates, Exchange fees.
- Automated hard-risk limit breach alerts.

### 3. Executive Analytics Dashboard
- 8 Primary KPI Cards: Account Equity, Net Realized P&L, Today's P&L, Win Rate, Profit Factor, Avg R-Multiple, Max Drawdown, and Discipline Score.
- Interactive SVG Area Equity Growth Curve.
- Daily Realized P&L green/red bar charts.
- Win / Loss outcome distribution donut chart.
- Best & Worst Strategy performance ranking.
- Quick-filter bar: Today, Yesterday, This Week, This Month, This Year, All Time, Market, and Direction.

### 4. Trade Journal & Audit Table
- High-density financial data table with custom column sorting and pagination.
- Full text search across symbols, notes, and technical setups.
- Deep-dive Trade Inspection Modal: Entry/Exit timestamps, R-multiple, P&L percentage, psychology reflections, and execution notes.
- One-click duplicate and delete functions.

### 5. Risk Management Desk
- Interactive Position Sizing Calculator ($Units = \text{Risk Amount} / \text{Risk Per Unit}$).
- Warning alerts if position size exceeds available account capital.
- Active daily loss limit ceiling and open position exposure monitors.

### 6. Trading Calendar
- Color-coded monthly calendar displaying daily net P&L and execution counts.
- Interactive day modal showing trades taken and daily discipline score.

### 7. Strategy Playbook & Library
- Systematize rules of engagement: Entry conditions, Target rules, Stop loss rules, and Expected R:R.
- Live performance tracking per strategy.

### 8. Psychology Journal
- Pre-market state of mind vs post-session emotion auditing.
- Sliders for Confidence, FOMO urge, and Discipline (1-10).
- Red flag detectors for revenge trading and overtrading.

### 9. Long-term Portfolio Tracker
- Segregated long-term compounding assets and index holdings.
- Real-time valuation, cost basis, unrealized gain/loss, and dividend yield calculations.

### 10. Watchlist & Key Levels
- Plan trigger entries, support/resistance, and invalidation levels before risking capital.
- One-click transfer from watchlist setup to live trade entry.

### 11. AI Trading Assistant
- Grounded intelligence analyzing the trader's actual historical database records.
- Explains expectancy, compares long vs short directional performance, and highlights behavioral mistakes.

### 12. Import & Export Center
- CSV Broker Import with auto-detection of columns and preview mapping.
- Instant CSV export of all journal records.
- Formatted PDF Performance Audit Report generation.

### 13. Supabase Cloud PostgreSQL with Row Level Security (RLS)
- Comprehensive SQL schema in `supabase/schema.sql`.
- Strict RLS policies guaranteeing 100% multi-tenant user record isolation.
- Seamless dual-mode architecture: Runs offline with persistent local storage when keys are absent, or seamlessly with live Supabase PostgreSQL.

---

## 🛠️ Technology Stack

- **Frontend**: React 18, Vite 6, TypeScript
- **Styling & UI**: Tailwind CSS, Lucide React, Custom Fintech Design System
- **State Management**: Zustand
- **Financial Calculations**: Decimal.js
- **Charts**: Recharts
- **Data & File Processing**: PapaParse, jsPDF, jsPDF-AutoTable, Date-fns
- **Database & Auth**: Supabase (@supabase/supabase-js), PostgreSQL with RLS
- **Testing**: Vitest

---

## 🚀 Getting Started

### 1. Installation
Clone the repository and install dependencies:
```bash
npm install
```

### 2. Configure Environment (Optional for Cloud Supabase)
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Add your Supabase project credentials (leave blank to run in offline local persistence mode):
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Setup Supabase Database
In your Supabase project dashboard:
1. Navigate to **SQL Editor**.
2. Open and copy the contents of `supabase/schema.sql`.
3. Paste into the SQL editor and click **Run**.

### 4. Run Development Server
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

### 5. Run Automated Tests
```bash
npm run test
```

### 6. Production Build
```bash
npm run build
```
