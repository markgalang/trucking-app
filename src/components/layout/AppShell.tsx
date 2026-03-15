import { type PropsWithChildren, useEffect, useState } from 'react';
import { Menu } from 'lucide-react';
import { useLocation } from 'react-router-dom';

import { ThemeToggle } from '@/components/features/ThemeToggle';
import { Sidebar } from '@/components/layout/Sidebar';
import { Button } from '@/components/ui/Button';
import { useAppState } from '@/hooks/useAppState';

export function AppShell({ children }: PropsWithChildren) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { dispatch } = useAppState();

  useEffect(() => {
    dispatch({ type: 'SET_LAST_VISITED_ROUTE', payload: location.pathname });
    setSidebarOpen(false);
  }, [dispatch, location.pathname]);

  return (
    <div className="min-h-screen bg-bg text-text">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top_left,rgba(14,116,144,0.12),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(249,115,22,0.12),transparent_25%)]" />
      <div className="relative mx-auto flex max-w-[1800px] gap-4 p-4">
        <Sidebar isOpen={sidebarOpen} onNavigate={() => setSidebarOpen(false)} />
        <div className="flex min-h-[calc(100vh-2rem)] flex-1 flex-col gap-6">
          <header className="flex items-center justify-between rounded-[28px] border border-border/70 bg-surface/90 px-5 py-4 shadow-panel backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <Button
                variant="secondary"
                className="h-11 w-11 rounded-full p-0 lg:hidden"
                onClick={() => setSidebarOpen((current) => !current)}
                aria-label="Toggle navigation"
              >
                <Menu className="h-4 w-4" />
              </Button>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent">Operations center</p>
                <h1 className="font-display text-lg font-semibold text-text">Fleet management workspace</h1>
              </div>
            </div>
            <ThemeToggle />
          </header>
          <main className="flex-1 pb-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
