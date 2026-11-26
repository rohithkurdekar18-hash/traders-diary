import React from 'react';
import { cn } from '../../lib/utils';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  glow?: 'none' | 'primary' | 'profit' | 'loss';
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, glow = 'none', children, ...props }, ref) => {
    const glowStyles = {
      none: '',
      primary: 'border-primary/40 shadow-lg shadow-blue-500/5',
      profit: 'border-profit/40 shadow-lg shadow-green-500/5',
      loss: 'border-loss/40 shadow-lg shadow-red-500/5',
    };

    return (
      <div
        ref={ref}
        className={cn(
          'bg-slate-900/90 border border-slate-800 rounded-xl p-5 backdrop-blur-md transition-all duration-200',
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
  <div className={cn('flex flex-col space-y-1.5 pb-4 border-b border-slate-800/80 mb-4', className)} {...props}>
    {children}
  </div>
);

export const CardTitle = ({ className, children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
  <h3 className={cn('text-base font-semibold text-slate-100 tracking-tight flex items-center gap-2', className)} {...props}>
    {children}
  </h3>
);

export const CardDescription = ({ className, children, ...props }: React.HTMLAttributes<HTMLParagraphElement>) => (
  <p className={cn('text-xs text-slate-400', className)} {...props}>
    {children}
  </p>
);
