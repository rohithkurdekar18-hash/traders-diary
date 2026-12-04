import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, BookOpen, PlusCircle, Eye, Menu } from 'lucide-react';
import { cn } from '../../lib/utils';

interface MobileBottomNavProps {
  onOpenMenu: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({ onOpenMenu }) => {
  const location = useLocation();

  const items = [
    { label: 'Home', icon: LayoutDashboard, path: '/' },
    { label: 'Journal', icon: BookOpen, path: '/journal' },
    { label: 'Add Trade', icon: PlusCircle, path: '/add-trade', primary: true },
    { label: 'Watchlist', icon: Eye, path: '/watchlist' },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-[0_-4px_20px_rgba(15,23,42,0.06)] px-2 pt-1.5 pb-[max(0.45rem,env(safe-area-inset-bottom))]"
    >
      <div className="grid grid-cols-5 items-center max-w-md mx-auto">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          if (item.primary) {
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className="flex flex-col items-center justify-center -mt-4"
              >
                <div
                  className={cn(
                    'h-11 w-11 rounded-2xl flex items-center justify-center shadow-lg transition-transform active:scale-95',
                    isActive
                      ? 'bg-blue-600 text-white shadow-blue-500/35'
                      : 'bg-gradient-to-tr from-orange-500 to-amber-500 text-white shadow-orange-500/35'
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-[10px] font-bold text-orange-600 mt-0.5">Add</span>
              </NavLink>
            );
          }

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={cn(
                'flex flex-col items-center justify-center py-1 rounded-xl transition-colors active:scale-95',
                isActive ? 'text-blue-600' : 'text-slate-500 hover:text-slate-800'
              )}
            >
              <Icon className={cn('h-5 w-5', isActive && 'stroke-[2.4]')} />
              <span className={cn('text-[10px] mt-0.5', isActive ? 'font-bold' : 'font-medium')}>
                {item.label}
              </span>
            </NavLink>
          );
        })}

        <button
          type="button"
          onClick={onOpenMenu}
          className="flex flex-col items-center justify-center py-1 rounded-xl text-slate-500 hover:text-slate-800 active:scale-95"
        >
          <Menu className="h-5 w-5" />
          <span className="text-[10px] font-medium mt-0.5">More</span>
        </button>
      </div>
    </nav>
  );
};
