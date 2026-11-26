import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppLayout } from './components/layout/AppLayout';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { Login } from './pages/auth/Login';
import { Register, ForgotPassword } from './pages/auth/Register';
import { OnboardingWizard } from './pages/onboarding/OnboardingWizard';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { JournalPage } from './pages/journal/JournalPage';
import { AddTradePage } from './pages/add-trade/AddTradePage';
import { AnalyticsPage } from './pages/analytics/AnalyticsPage';
import { PortfolioTrackerPage } from './pages/portfolio/PortfolioTrackerPage';
import { RiskManagementPage } from './pages/risk/RiskManagementPage';
import { StrategyLibraryPage } from './pages/strategies/StrategyLibraryPage';
import { PsychologyJournalPage } from './pages/psychology/PsychologyJournalPage';
import { WatchlistPage } from './pages/watchlist/WatchlistPage';
import { TradingCalendarPage } from './pages/calendar/TradingCalendarPage';
import { GoalsPage } from './pages/goals/GoalsPage';
import { ReportsPage } from './pages/reports/ReportsPage';
import { ImportExportPage } from './pages/import-export/ImportExportPage';
import { AiAssistantPage } from './pages/ai/AiAssistantPage';
import { BacktestingPage } from './pages/backtest/BacktestingPage';
import { AccountsPage } from './pages/accounts/AccountsPage';
import { ProfilePage } from './pages/profile/ProfilePage';
import { SettingsPage } from './pages/settings/SettingsPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { useAuthStore } from './store/authStore';

const queryClient = new QueryClient();

export function App() {
  const { initialize } = useAuthStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Public Auth Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/onboarding" element={<OnboardingWizard />} />

          {/* Protected Application Routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/journal" element={<JournalPage />} />
              <Route path="/add-trade" element={<AddTradePage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/portfolio" element={<PortfolioTrackerPage />} />
              <Route path="/risk" element={<RiskManagementPage />} />
              <Route path="/strategies" element={<StrategyLibraryPage />} />
              <Route path="/psychology" element={<PsychologyJournalPage />} />
              <Route path="/watchlist" element={<WatchlistPage />} />
              <Route path="/calendar" element={<TradingCalendarPage />} />
              <Route path="/goals" element={<GoalsPage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/import-export" element={<ImportExportPage />} />
              <Route path="/ai-assistant" element={<AiAssistantPage />} />
              <Route path="/backtesting" element={<BacktestingPage />} />
              <Route path="/accounts" element={<AccountsPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/admin" element={<AdminDashboardPage />} />
            </Route>
          </Route>

          {/* Catch all fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
