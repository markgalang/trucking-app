import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';

import { AppShell } from '@/components/layout/AppShell';
import { LoadingState } from '@/components/ui/LoadingState';
import { useAppState } from '@/hooks/useAppState';

const Dashboard = lazy(async () => {
  const module = await import('@/pages/Dashboard');
  return { default: module.Dashboard };
});

const TrucksPage = lazy(async () => {
  const module = await import('@/pages/Trucks/TrucksPage');
  return { default: module.TrucksPage };
});

const DriversPage = lazy(async () => {
  const module = await import('@/pages/Drivers/DriversPage');
  return { default: module.DriversPage };
});

const ContractsPage = lazy(async () => {
  const module = await import('@/pages/Contracts/ContractsPage');
  return { default: module.ContractsPage };
});

const FuelExpensesPage = lazy(async () => {
  const module = await import('@/pages/FuelExpenses/FuelExpensesPage');
  return { default: module.FuelExpensesPage };
});

const InventoryPage = lazy(async () => {
  const module = await import('@/pages/Inventory/InventoryPage');
  return { default: module.InventoryPage };
});

function InitialRoute() {
  const {
    state: {
      meta: { lastVisitedRoute },
    },
  } = useAppState();

  return <Navigate to={lastVisitedRoute || '/dashboard'} replace />;
}

export default function App() {
  const { isReady } = useAppState();

  if (!isReady) {
    return (
      <div className="min-h-screen bg-bg p-4">
        <LoadingState />
      </div>
    );
  }

  return (
    <AppShell>
      <Suspense fallback={<LoadingState />}>
        <Routes>
          <Route path="/" element={<InitialRoute />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/trucks" element={<TrucksPage />} />
          <Route path="/trucks/:truckId" element={<TrucksPage />} />
          <Route path="/drivers" element={<DriversPage />} />
          <Route path="/contracts" element={<ContractsPage />} />
          <Route path="/fuel-expenses" element={<FuelExpensesPage />} />
          <Route path="/inventory" element={<InventoryPage />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Suspense>
    </AppShell>
  );
}
