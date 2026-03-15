import type { HTMLAttributes } from 'react';

import { cn } from '@/utils/cn';

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-border/70 bg-surface/90 shadow-panel backdrop-blur-sm',
        className,
      )}
      {...props}
    />
  );
}
