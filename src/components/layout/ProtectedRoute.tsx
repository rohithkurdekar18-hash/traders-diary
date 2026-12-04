import React, { useEffect } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useTradeStore } from '../../store/tradeStore';
import { useAccountStore } from '../../store/accountStore';
import { useWatchlistStore, useGoalStore, useBacktestStore } from '../../store/watchlistStore';
import { usePsychologyStore } from '../../store/psychologyStore';
import { usePortfolioStore } from '../../store/portfolioStore';

export const ProtectedRoute: React.FC = () => {
  const { user, profile, isLoading } = useAuthStore();
  const { fetchTrades, fetchStrategies } = useTradeStore();
  const { fetchAccounts } = useAccountStore();
  const reloadWatchlist = useWatchlistStore((s) => s.reloadFromStorage);
  const reloadGoals = useGoalStore((s) => s.reloadFromStorage);
  const reloadBacktests = useBacktestStore((s) => s.reloadFromStorage);
  const reloadPsychology = usePsychologyStore((s) => s.reloadFromStorage);
  const reloadPortfolio = usePortfolioStore((s) => s.reloadFromStorage);

  useEffect(() => {
    if (user) {
      fetchTrades();
      fetchStrategies();
      fetchAccounts();
      reloadWatchlist();
      reloadGoals();
      reloadBacktests();
      reloadPsychology();
      reloadPortfolio();
    }
  }, [
    user,
    fetchTrades,
    fetchStrategies,
    fetchAccounts,
    reloadWatchlist,
    reloadGoals,
    reloadBacktests,
    reloadPsychology,
    reloadPortfolio,
  ]);

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] w-full flex flex-col items-center justify-center bg-gradient-to-br from-sky-100 via-blue-50 to-orange-100 text-slate-800">
        <div className="h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm font-semibold tracking-wide text-slate-600">Loading Trader's Diary...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Redirect to onboarding if not completed yet
  if (profile && profile.is_onboarded === false && window.location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />;
  }

  return <Outlet />;
};
