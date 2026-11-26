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
    default: 'bg-slate-800 text-slate-300 border border-slate-700',
    profit: 'bg-green-950/60 text-green-400 border border-green-800/60 font-semibold',
    loss: 'bg-red-950/60 text-red-400 border border-red-800/60 font-semibold',
    warning: 'bg-amber-950/60 text-amber-400 border border-amber-800/60 font-semibold',
    info: 'bg-blue-950/60 text-blue-400 border border-blue-800/60 font-semibold',
    outline: 'border border-slate-700 text-slate-400',
  };

  const sizes = {
    sm: 'text-[10px] px-1.5 py-0.5 rounded',
    md: 'text-xs px-2.5 py-0.5 rounded-md',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 font-medium select-none',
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
