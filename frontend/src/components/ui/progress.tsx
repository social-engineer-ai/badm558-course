'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

interface ProgressProps {
  value: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'success' | 'warning' | 'error';
  showLabel?: boolean;
  className?: string;
}

export function Progress({
  value,
  max = 100,
  size = 'md',
  variant = 'default',
  showLabel = false,
  className,
}: ProgressProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  const sizes = {
    sm: 'h-1.5',
    md: 'h-2.5',
    lg: 'h-4',
  };

  const variants = {
    default: 'bg-primary-600',
    success: 'bg-green-600',
    warning: 'bg-yellow-500',
    error: 'bg-red-600',
  };

  return (
    <div className={cn('w-full', className)}>
      <div className={cn('w-full bg-slate-200 rounded-full', sizes[size])}>
        <div
          className={cn(
            'rounded-full transition-all duration-300',
            sizes[size],
            variants[variant]
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showLabel && (
        <p className="mt-1 text-sm text-slate-600 text-right">
          {percentage.toFixed(0)}%
        </p>
      )}
    </div>
  );
}

interface BudgetProgressProps {
  used: number;
  limit: number;
  className?: string;
}

export function BudgetProgress({ used, limit, className }: BudgetProgressProps) {
  const percentage = (used / limit) * 100;
  const variant =
    percentage >= 90 ? 'error' : percentage >= 80 ? 'warning' : 'default';

  return (
    <div className={cn('space-y-1', className)}>
      <div className="flex justify-between text-sm">
        <span className="text-slate-600">
          ${used.toFixed(2)} / ${limit.toFixed(2)}
        </span>
        <span
          className={cn(
            'font-medium',
            variant === 'error'
              ? 'text-red-600'
              : variant === 'warning'
              ? 'text-yellow-600'
              : 'text-slate-600'
          )}
        >
          {percentage.toFixed(0)}%
        </span>
      </div>
      <Progress value={used} max={limit} variant={variant} size="md" />
    </div>
  );
}
