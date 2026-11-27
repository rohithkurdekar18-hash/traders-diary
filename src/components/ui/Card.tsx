import React from 'react';
import { cn } from '../../lib/utils';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  glow?: 'none' | 'primary' | 'profit' | 'loss';
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, glow = 'none', children, ...props }, ref) => {
    const glowStyles = {
      none: '',
      primary: 'border-blue-400 shadow-md shadow-blue-500/10',
      profit: 'border-emerald-400 shadow-md shadow-emerald-500/10',
      loss: 'border-red-400 shadow-md shadow-red-500/10',
    };

    return (
      <div
        ref={ref}
        className={cn(
          'bg-white/90 border border-slate-200/90 rounded-2xl p-5 shadow-sm backdrop-blur-sm transition-all duration-200 text-slate-800',
          glowStyles[glow],
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);
Card.displayName = 'Card';

export const CardHeader = ({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('flex flex-col space-y-1 pb-3 border-b border-slate-100 mb-3', className)} {...props}>
    {children}
  </div>
);

export const CardTitle = ({ className, children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
  <h3 className={cn('text-base font-bold text-slate-900 tracking-tight flex items-center gap-2', className)} {...props}>
    {children}
  </h3>
);

export const CardDescription = ({ className, children, ...props }: React.HTMLAttributes<HTMLParagraphElement>) => (
  <p className={cn('text-xs text-slate-500', className)} {...props}>
    {children}
  </p>
);
