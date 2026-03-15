import type { ReactNode } from 'react';

import { Card } from '@/components/ui/Card';

interface StatCardProps {
  label: string;
  value: string;
  hint: string;
  icon: ReactNode;
}

export function StatCard({ label, value, hint, icon }: StatCardProps) {
  return (
    <Card className="relative overflow-hidden p-5">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-accent via-sky-400 to-warning" />
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted">{label}</p>
          <p className="font-display text-3xl font-semibold tracking-tight text-text">{value}</p>
          <p className="text-sm text-muted">{hint}</p>
        </div>
        <div className="rounded-2xl bg-accentSoft p-3 text-accent">{icon}</div>
      </div>
    </Card>
  );
}
