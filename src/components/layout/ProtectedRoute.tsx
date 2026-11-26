import React, { useEffect } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useTradeStore } from '../../store/tradeStore';
import { useAccountStore } from '../../store/accountStore';

export const ProtectedRoute: React.FC = () => {
  const { user, profile, isLoading } = useAuthStore();
  const { fetchTrades, fetchStrategies } = useTradeStore();
  const { fetchAccounts } = useAccountStore();

  useEffect(() => {
    if (user) {
      fetchTrades();
      fetchStrategies();
      fetchAccounts();
    }
  }, [user, fetchTrades, fetchStrategies, fetchAccounts]);

  if (isLoading) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#101827] text-slate-200">
        <div className="h-10 w-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm font-semibold tracking-wide text-slate-400">Loading Trader's Diary...</p>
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
