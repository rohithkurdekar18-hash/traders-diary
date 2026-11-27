import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

export const AppLayout: React.FC = () => {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-gradient-to-br from-sky-100/90 via-blue-50/80 to-orange-100/90 relative text-slate-800">
      {/* Soft light blue and warm orange ambient glow orbs */}
      <div className="pointer-events-none fixed -top-32 -left-32 w-[550px] h-[550px] bg-sky-300/40 rounded-full blur-[120px] z-0" />
      <div className="pointer-events-none fixed -bottom-32 -right-32 w-[550px] h-[550px] bg-orange-300/40 rounded-full blur-[120px] z-0" />
      <div className="pointer-events-none fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-gradient-to-r from-blue-200/30 to-orange-200/30 rounded-full blur-[140px] z-0" />

      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative z-10">
        <Topbar />
        <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 pb-16">
          <div className="max-w-6xl mx-auto space-y-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
