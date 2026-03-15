import {
  differenceInCalendarDays,
  format,
  isAfter,
  isBefore,
  parseISO,
  startOfMonth,
  subMonths,
} from 'date-fns';

import type { AppState, Contract, Driver, Expense, Part, Truck } from '@/types';

export function getCurrentDriverForTruck(truckId: string, drivers: Driver[]) {
  return drivers.find((driver) => !driver.archived && driver.assignedTruckId === truckId);
}

export function getTruckById(trucks: Truck[], truckId?: string) {
  return trucks.find((truck) => truck.id === truckId);
}

export function getDriverById(drivers: Driver[], driverId?: string) {
  return drivers.find((driver) => driver.id === driverId);
}

export function getLowStockParts(parts: Part[]) {
  return parts.filter((part) => !part.archived && part.stockLevel <= part.reorderLevel);
}

export function getDriverExpiryWarnings(drivers: Driver[], daysAhead = 30) {
  const now = new Date();

  return drivers
    .filter((driver) => !driver.archived)
    .map((driver) => {
      const licenseDate = parseISO(driver.licenseExpiry);
      const medicalDate = parseISO(driver.medicalCardExpiry);
      const licenseDays = differenceInCalendarDays(licenseDate, now);
      const medicalDays = differenceInCalendarDays(medicalDate, now);

      return {
        driver,
        licenseDays,
        medicalDays,
        hasWarning: licenseDays <= daysAhead || medicalDays <= daysAhead,
      };
    })
    .filter((entry) => entry.hasWarning)
    .sort((a, b) => Math.min(a.licenseDays, a.medicalDays) - Math.min(b.licenseDays, b.medicalDays));
}

export function getDashboardMetrics(state: AppState) {
  const monthStart = startOfMonth(new Date());
  const fuelSpentThisMonth = state.fuelRecords
    .filter((record) => isAfter(parseISO(record.date), monthStart))
    .reduce((total, record) => total + record.totalCost, 0);

  return {
    totalTrucks: state.trucks.filter((truck) => !truck.archived).length,
    activeContracts: state.contracts.filter(
      (contract) => !contract.archived && contract.status !== 'delivered',
    ).length,
    totalDrivers: state.drivers.filter((driver) => !driver.archived).length,
    fuelSpentThisMonth,
    maintenanceAlerts:
      state.trucks.filter((truck) => !truck.archived && truck.status === 'in-repair').length +
      getLowStockParts(state.parts).length,
  };
}

export function getTruckUtilizationData(trucks: Truck[]) {
  return [
    {
      name: 'Active',
      value: trucks.filter((truck) => !truck.archived && truck.status === 'active').length,
      fill: 'rgb(var(--color-accent))',
    },
    {
      name: 'In Repair',
      value: trucks.filter((truck) => !truck.archived && truck.status === 'in-repair').length,
      fill: 'rgb(var(--color-warning))',
    },
    {
      name: 'Inactive',
      value: trucks.filter((truck) => !truck.archived && truck.status === 'inactive').length,
      fill: 'rgb(var(--color-muted))',
    },
  ];
}

function buildMonthlySeries<T>(
  items: T[],
  valueGetter: (item: T) => number,
  dateGetter: (item: T) => string,
  months = 6,
) {
  const now = new Date();
  const range = Array.from({ length: months }, (_, index) => subMonths(now, months - index - 1));

  return range.map((monthDate) => {
    const key = format(monthDate, 'yyyy-MM');
    const value = items
      .filter((item) => format(parseISO(dateGetter(item)), 'yyyy-MM') === key)
      .reduce((sum, item) => sum + valueGetter(item), 0);

    return {
      label: format(monthDate, 'MMM'),
      value,
    };
  });
}

export function getFuelTrendData(state: AppState, months = 6) {
  return buildMonthlySeries(state.fuelRecords, (record) => record.totalCost, (record) => record.date, months);
}

export function getMaintenanceTrendData(state: AppState, months = 6) {
  return buildMonthlySeries(
    state.expenses.filter((expense) => ['repairs', 'tires', 'oil'].includes(expense.category)),
    (expense) => expense.amount,
    (expense) => expense.date,
    months,
  );
}

export function getExpenseTrendData(state: AppState, months = 6) {
  return buildMonthlySeries(state.expenses, (expense) => expense.amount, (expense) => expense.date, months);
}

export function getContractCost(contract: Contract, expenses: Expense[]) {
  return expenses
    .filter((expense) => expense.contractId === contract.id)
    .reduce((total, expense) => total + expense.amount, 0);
}

export function getContractMargin(contract: Contract, expenses: Expense[]) {
  return contract.revenue - getContractCost(contract, expenses);
}

export function getContractsSummary(state: AppState) {
  const activeContracts = state.contracts.filter((contract) => !contract.archived && contract.status !== 'delivered');
  const deliveredContracts = state.contracts.filter(
    (contract) => !contract.archived && contract.status === 'delivered',
  );
  const receivables = state.contracts
    .filter((contract) => !contract.archived && contract.paymentStatus !== 'paid')
    .reduce((sum, contract) => sum + contract.revenue, 0);
  const bookedRevenue = state.contracts
    .filter((contract) => !contract.archived)
    .reduce((sum, contract) => sum + contract.revenue, 0);

  return {
    activeContracts: activeContracts.length,
    deliveredContracts: deliveredContracts.length,
    receivables,
    bookedRevenue,
  };
}

export function getFuelSummary(state: AppState) {
  const now = new Date();
  const currentMonth = format(now, 'yyyy-MM');
  const currentYear = format(now, 'yyyy');

  const fuelThisMonth = state.fuelRecords
    .filter((record) => format(parseISO(record.date), 'yyyy-MM') === currentMonth)
    .reduce((total, record) => total + record.totalCost, 0);
  const fuelThisYear = state.fuelRecords
    .filter((record) => format(parseISO(record.date), 'yyyy') === currentYear)
    .reduce((total, record) => total + record.totalCost, 0);
  const expensesThisMonth = state.expenses
    .filter((expense) => format(parseISO(expense.date), 'yyyy-MM') === currentMonth)
    .reduce((total, expense) => total + expense.amount, 0);
  const maintenanceThisYear = state.expenses
    .filter(
      (expense) =>
        format(parseISO(expense.date), 'yyyy') === currentYear &&
        ['repairs', 'tires', 'oil'].includes(expense.category),
    )
    .reduce((total, expense) => total + expense.amount, 0);

  return {
    fuelThisMonth,
    fuelThisYear,
    expensesThisMonth,
    maintenanceThisYear,
  };
}

export function getInventorySummary(parts: Part[]) {
  const activeParts = parts.filter((part) => !part.archived);
  const inventoryValue = activeParts.reduce((total, part) => total + part.stockLevel * part.unitCost, 0);
  return {
    activeParts: activeParts.length,
    lowStockParts: getLowStockParts(activeParts).length,
    inventoryValue,
  };
}

export function getContractAlerts(state: AppState) {
  const now = new Date();

  return state.contracts.filter((contract) => {
    if (contract.archived || contract.paymentStatus !== 'overdue') {
      return false;
    }

    return isBefore(parseISO(contract.deliveryDate), now);
  });
}
