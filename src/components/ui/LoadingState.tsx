import { LoaderCircle } from 'lucide-react';

import { Card } from '@/components/ui/Card';

interface LoadingStateProps {
  label?: string;
}

export function LoadingState({ label = 'Loading fleet workspace...' }: LoadingStateProps) {
  return (
    <Card className="flex min-h-52 items-center justify-center gap-3 p-8">
      <LoaderCircle className="h-5 w-5 animate-spin text-accent" />
      <span className="text-sm text-muted">{label}</span>
    </Card>
  );
}
