import React from 'react';
import { cn } from '../../lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'profit' | 'loss' | 'warning' | 'info' | 'outline';
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant = 'default',
  size = 'md',
  children,
  ...props
}) => {
  const variants = {
    default: 'bg-slate-100 text-slate-700 border border-slate-200',
    profit: 'bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold',
    loss: 'bg-red-50 text-red-700 border border-red-200 font-bold',
    warning: 'bg-orange-50 text-orange-700 border border-orange-200 font-bold',
    info: 'bg-blue-50 text-blue-700 border border-blue-200 font-bold',
    outline: 'border border-slate-300 text-slate-600 bg-white/60',
  };

  const sizes = {
    sm: 'text-[11px] px-2 py-0.5 rounded-md',
    md: 'text-xs px-2.5 py-1 rounded-lg',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 font-semibold select-none',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};
