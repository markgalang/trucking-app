import type { ReactNode } from 'react';

import { Card } from '@/components/ui/Card';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <Card className="flex min-h-52 flex-col items-center justify-center gap-4 border-dashed p-8 text-center">
      <div className="max-w-md space-y-2">
        <h3 className="font-display text-xl font-semibold text-text">{title}</h3>
        <p className="text-sm leading-6 text-muted">{description}</p>
      </div>
      {action}
    </Card>
  );
}
