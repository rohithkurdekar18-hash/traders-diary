import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { MobileBottomNav } from './MobileBottomNav';

export const AppLayout: React.FC = () => {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-gradient-to-br from-sky-100/90 via-blue-50/80 to-orange-100/90 relative text-slate-800">
      {/* Soft light blue and warm orange ambient glow orbs */}
      <div className="pointer-events-none fixed -top-32 -left-32 w-[550px] h-[550px] bg-sky-300/40 rounded-full blur-[120px] z-0" />
      <div className="pointer-events-none fixed -bottom-32 -right-32 w-[550px] h-[550px] bg-orange-300/40 rounded-full blur-[120px] z-0" />
      <div className="pointer-events-none fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-gradient-to-r from-blue-200/30 to-orange-200/30 rounded-full blur-[140px] z-0" />

      <Sidebar
        mobileOpen={mobileNavOpen}
        onMobileClose={() => setMobileNavOpen(false)}
      />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative z-10">
        <Topbar onOpenMobileMenu={() => setMobileNavOpen(true)} />
        <main className="flex-1 overflow-y-auto px-3 sm:px-6 py-4 sm:py-6 pb-24 md:pb-16">
          <div className="max-w-6xl mx-auto space-y-5 sm:space-y-6">
            <Outlet />
          </div>
        </main>
        <MobileBottomNav onOpenMenu={() => setMobileNavOpen(true)} />
      </div>
    </div>
  );
};
