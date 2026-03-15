import {
  createContext,
  type Dispatch,
  type PropsWithChildren,
  useContext,
  useEffect,
  useReducer,
  useState,
} from 'react';

import { APP_STORAGE_KEY, readStorage, writeStorage } from '@/lib/localStorage';
import type { AppAction, AppState, Driver, FuelRecord, InventoryTransaction, Truck } from '@/types';
import { createSeedState, localizeSeedState } from '@/utils/seedData';

interface AppContextValue {
  state: AppState;
  dispatch: Dispatch<AppAction>;
  isReady: boolean;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function upsertById<T extends { id: string }>(items: T[], item: T) {
  const index = items.findIndex((entry) => entry.id === item.id);
  if (index === -1) {
    return [item, ...items];
  }

  return items.map((entry) => (entry.id === item.id ? item : entry));
}

function closeDriverAssignment(trucks: Truck[], truckId: string, driverId: string, date: string) {
  return trucks.map((truck) => {
    if (truck.id !== truckId) {
      return truck;
    }

    return {
      ...truck,
      updatedAt: date,
      driverHistory: truck.driverHistory.map((entry) =>
        entry.driverId === driverId && !entry.unassignedDate
          ? { ...entry, unassignedDate: date }
          : entry,
      ),
    };
  });
}

function openDriverAssignment(trucks: Truck[], truckId: string, driver: Driver, date: string) {
  return trucks.map((truck) => {
    if (truck.id !== truckId) {
      return truck;
    }

    const hasOpenEntry = truck.driverHistory.some(
      (entry) => entry.driverId === driver.id && !entry.unassignedDate,
    );

    return {
      ...truck,
      updatedAt: date,
      driverHistory: hasOpenEntry
        ? truck.driverHistory.map((entry) =>
            entry.driverId === driver.id && !entry.unassignedDate
              ? { ...entry, driverNameSnapshot: driver.name }
              : entry,
          )
        : [
            ...truck.driverHistory,
            {
              driverId: driver.id,
              driverNameSnapshot: driver.name,
              assignedDate: date,
            },
          ],
    };
  });
}

function syncDriverAssignments(state: AppState, incomingDriver: Driver) {
  const existingDriver = state.drivers.find((driver) => driver.id === incomingDriver.id);
  const previousTruckId = existingDriver?.assignedTruckId;
  const nextTruckId = incomingDriver.archived ? undefined : incomingDriver.assignedTruckId;
  let trucks = state.trucks;

  if (previousTruckId && previousTruckId !== nextTruckId) {
    trucks = closeDriverAssignment(trucks, previousTruckId, incomingDriver.id, incomingDriver.updatedAt);
  }

  const displacedDrivers =
    nextTruckId === undefined
      ? []
      : state.drivers.filter(
          (driver) =>
            driver.id !== incomingDriver.id && driver.assignedTruckId === nextTruckId && !driver.archived,
        );

  for (const displacedDriver of displacedDrivers) {
    trucks = closeDriverAssignment(trucks, nextTruckId!, displacedDriver.id, incomingDriver.updatedAt);
  }

  if (nextTruckId) {
    trucks = openDriverAssignment(trucks, nextTruckId, incomingDriver, incomingDriver.updatedAt);
  }

  const drivers = state.drivers.map((driver) => {
    if (driver.id === incomingDriver.id) {
      return {
        ...incomingDriver,
        assignedTruckId: nextTruckId,
      };
    }

    if (nextTruckId && driver.assignedTruckId === nextTruckId && !driver.archived) {
      return {
        ...driver,
        assignedTruckId: undefined,
        updatedAt: incomingDriver.updatedAt,
      };
    }

    return driver;
  });

  return {
    drivers: existingDriver ? drivers : [{ ...incomingDriver, assignedTruckId: nextTruckId }, ...drivers],
    trucks,
  };
}

function applyFuelRecord(state: AppState, record: FuelRecord) {
  const fuelRecords = upsertById(state.fuelRecords, record);
  const trucks = state.trucks.map((truck) =>
    truck.id === record.truckId && record.odometer > truck.odometer
      ? { ...truck, odometer: record.odometer, updatedAt: record.updatedAt }
      : truck,
  );

  return {
    ...state,
    fuelRecords,
    trucks,
  };
}

function archiveTruckState(state: AppState, truckId: string) {
  const archivedAt = new Date().toISOString();
  let trucks: Truck[] = state.trucks.map((truck) =>
    truck.id === truckId
      ? {
          ...truck,
          archived: true,
          status: 'inactive' as Truck['status'],
          updatedAt: archivedAt,
        }
      : truck,
  );

  const drivers = state.drivers.map((driver) => {
    if (driver.assignedTruckId !== truckId) {
      return driver;
    }

    trucks = closeDriverAssignment(trucks, truckId, driver.id, archivedAt);

    return {
      ...driver,
      assignedTruckId: undefined,
      updatedAt: archivedAt,
    };
  });

  return {
    ...state,
    trucks,
    drivers,
  };
}

function archiveDriverState(state: AppState, driverId: string) {
  const existingDriver = state.drivers.find((driver) => driver.id === driverId);
  if (!existingDriver) {
    return state;
  }

  const archivedAt = new Date().toISOString();
  const archivedDriver: Driver = {
    ...existingDriver,
    assignedTruckId: undefined,
    status: 'archived',
    archived: true,
    updatedAt: archivedAt,
  };

  const synced = syncDriverAssignments(state, archivedDriver);
  return {
    ...state,
    drivers: synced.drivers,
    trucks: synced.trucks,
  };
}

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'UPSERT_TRUCK':
      return {
        ...state,
        trucks: upsertById(state.trucks, action.payload),
      };
    case 'ARCHIVE_TRUCK':
      return archiveTruckState(state, action.payload);
    case 'UPSERT_DRIVER': {
      const synced = syncDriverAssignments(state, action.payload);
      return {
        ...state,
        drivers: synced.drivers,
        trucks: synced.trucks,
      };
    }
    case 'ARCHIVE_DRIVER':
      return archiveDriverState(state, action.payload);
    case 'UPSERT_CONTRACT':
      return {
        ...state,
        contracts: upsertById(state.contracts, action.payload),
      };
    case 'UPDATE_CONTRACT_STATUS':
      return {
        ...state,
        contracts: state.contracts.map((contract) =>
          contract.id === action.payload.id
            ? { ...contract, status: action.payload.status, updatedAt: new Date().toISOString() }
            : contract,
        ),
      };
    case 'UPSERT_FUEL_RECORD':
      return applyFuelRecord(state, action.payload);
    case 'UPSERT_EXPENSE':
      return {
        ...state,
        expenses: upsertById(state.expenses, action.payload),
      };
    case 'UPSERT_PART':
      return {
        ...state,
        parts: upsertById(state.parts, action.payload),
      };
    case 'ARCHIVE_PART':
      return {
        ...state,
        parts: state.parts.map((part) =>
          part.id === action.payload
            ? { ...part, archived: true, updatedAt: new Date().toISOString() }
            : part,
        ),
      };
    case 'RECORD_INVENTORY_TRANSACTION': {
      const transaction: InventoryTransaction = action.payload;
      return {
        ...state,
        inventoryTransactions: [transaction, ...state.inventoryTransactions],
        parts: state.parts.map((part) =>
          part.id === transaction.partId
            ? {
                ...part,
                stockLevel:
                  transaction.type === 'purchase'
                    ? part.stockLevel + transaction.quantity
                    : Math.max(0, part.stockLevel - transaction.quantity),
                updatedAt: transaction.updatedAt,
                unitCost: transaction.unitCost ?? part.unitCost,
              }
            : part,
        ),
      };
    }
    case 'SET_LAST_VISITED_ROUTE':
      return {
        ...state,
        meta: {
          ...state.meta,
          lastVisitedRoute: action.payload,
        },
      };
    default:
      return state;
  }
}

function createInitialState() {
  return localizeSeedState(readStorage<AppState>(APP_STORAGE_KEY, createSeedState()));
}

export function AppProvider({ children }: PropsWithChildren) {
  const [state, dispatch] = useReducer(appReducer, undefined, createInitialState);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    writeStorage(APP_STORAGE_KEY, state);
  }, [state]);

  useEffect(() => {
    setIsReady(true);
  }, []);

  return <AppContext.Provider value={{ state, dispatch, isReady }}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider.');
  }

  return context;
}
