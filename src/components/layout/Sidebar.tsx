import { ClipboardList, Fuel, Gauge, Package, Truck, Users } from 'lucide-react';
import { NavLink } from 'react-router-dom';

import { cn } from '@/utils/cn';

const navigation = [
  { to: '/dashboard', label: 'Dashboard', icon: Gauge },
  { to: '/trucks', label: 'Fleet', icon: Truck },
  { to: '/drivers', label: 'Drivers', icon: Users },
  { to: '/contracts', label: 'Contracts', icon: ClipboardList },
  { to: '/fuel-expenses', label: 'Fuel & Expenses', icon: Fuel },
  { to: '/inventory', label: 'Inventory', icon: Package },
];

interface SidebarProps {
  isOpen: boolean;
  onNavigate: () => void;
}

export function Sidebar({ isOpen, onNavigate }: SidebarProps) {
  return (
    <>
      <div
        className={cn(
          'fixed inset-0 z-30 bg-slate-950/50 backdrop-blur-sm transition lg:hidden',
          isOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={onNavigate}
      />
      <aside
        className={cn(
          'fixed inset-y-4 left-4 z-40 flex w-[280px] flex-col rounded-[28px] border border-border/70 bg-surface/95 p-4 shadow-panel transition lg:static lg:inset-auto lg:m-0 lg:h-[calc(100vh-2rem)] lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-[120%]',
        )}
      >
        <div className="rounded-2xl bg-gradient-to-br from-accent to-sky-700 p-5 text-white">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-white/70">FleetPilot</p>
          <h2 className="mt-3 font-display text-2xl font-semibold">Logistics OS</h2>
          <p className="mt-2 text-sm leading-6 text-white/80">
            Single-pane fleet visibility for dispatch, drivers, and maintenance.
          </p>
        </div>
        <nav className="mt-6 flex-1 space-y-2">
          {navigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition',
                  isActive
                    ? 'bg-accent text-white shadow-[0_16px_32px_-20px_rgba(14,116,144,0.85)]'
                    : 'text-muted hover:bg-surfaceAlt hover:text-text',
                )
              }
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="rounded-2xl border border-border/70 bg-surfaceAlt/80 p-4 text-sm text-muted">
          Dispatch-ready layout with locally persisted fleet records, charts, and export tools.
        </div>
      </aside>
    </>
  );
}
