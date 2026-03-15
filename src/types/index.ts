export type ThemeMode = 'light' | 'dark';

export type TruckStatus = 'active' | 'in-repair' | 'inactive';
export type DriverStatus = 'active' | 'on-leave' | 'archived';
export type ContractStatus = 'pending' | 'loaded' | 'in-transit' | 'delivered';
export type PaymentStatus = 'unpaid' | 'partial' | 'paid' | 'overdue';
export type FuelUnit = 'gallons' | 'liters';
export type ExpenseCategory =
  | 'repairs'
  | 'tires'
  | 'oil'
  | 'insurance'
  | 'tolls'
  | 'permits'
  | 'cleaning'
  | 'miscellaneous';
export type PartCategory =
  | 'tires'
  | 'filters'
  | 'brakes'
  | 'batteries'
  | 'fluids'
  | 'lighting'
  | 'safety'
  | 'other';
export type InventoryTransactionType = 'purchase' | 'usage';

export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface DriverAssignmentHistory {
  driverId: string;
  driverNameSnapshot: string;
  assignedDate: string;
  unassignedDate?: string;
}

export interface Truck extends BaseEntity {
  plate: string;
  make: string;
  model: string;
  year: number;
  vin: string;
  profileImage?: string;
  status: TruckStatus;
  odometer: number;
  notes: string;
  archived: boolean;
  driverHistory: DriverAssignmentHistory[];
}

export interface Driver extends BaseEntity {
  name: string;
  licenseNumber: string;
  licenseExpiry: string;
  medicalCardExpiry: string;
  phone: string;
  email: string;
  profileImage?: string;
  status: DriverStatus;
  assignedTruckId?: string;
  archived: boolean;
}

export interface Contract extends BaseEntity {
  loadNumber: string;
  customer: string;
  origin: string;
  destination: string;
  pickupDate: string;
  deliveryDate: string;
  status: ContractStatus;
  truckId?: string;
  driverId?: string;
  revenue: number;
  paymentStatus: PaymentStatus;
  notes: string;
  archived: boolean;
}

export interface FuelRecord extends BaseEntity {
  date: string;
  truckId: string;
  unit: FuelUnit;
  quantity: number;
  pricePerUnit: number;
  totalCost: number;
  odometer: number;
  station: string;
}

export interface Expense extends BaseEntity {
  date: string;
  truckId?: string;
  contractId?: string;
  category: ExpenseCategory;
  description: string;
  amount: number;
  vendor: string;
  notes: string;
}

export interface Part extends BaseEntity {
  name: string;
  sku: string;
  category: PartCategory;
  stockLevel: number;
  reorderLevel: number;
  unitCost: number;
  supplier: string;
  archived: boolean;
}

export interface InventoryTransaction extends BaseEntity {
  partId: string;
  type: InventoryTransactionType;
  quantity: number;
  date: string;
  reference: string;
  notes: string;
  unitCost?: number;
}

export interface AppMeta {
  seededAt: string;
  lastVisitedRoute: string;
}

export interface AppState {
  trucks: Truck[];
  drivers: Driver[];
  contracts: Contract[];
  fuelRecords: FuelRecord[];
  expenses: Expense[];
  parts: Part[];
  inventoryTransactions: InventoryTransaction[];
  meta: AppMeta;
}

export type AppAction =
  | { type: 'UPSERT_TRUCK'; payload: Truck }
  | { type: 'ARCHIVE_TRUCK'; payload: string }
  | { type: 'UPSERT_DRIVER'; payload: Driver }
  | { type: 'ARCHIVE_DRIVER'; payload: string }
  | { type: 'UPSERT_CONTRACT'; payload: Contract }
  | { type: 'UPDATE_CONTRACT_STATUS'; payload: { id: string; status: ContractStatus } }
  | { type: 'UPSERT_FUEL_RECORD'; payload: FuelRecord }
  | { type: 'UPSERT_EXPENSE'; payload: Expense }
  | { type: 'UPSERT_PART'; payload: Part }
  | { type: 'ARCHIVE_PART'; payload: string }
  | { type: 'RECORD_INVENTORY_TRANSACTION'; payload: InventoryTransaction }
  | { type: 'SET_LAST_VISITED_ROUTE'; payload: string };

export type ValidationErrors<T extends string = string> = Partial<Record<T, string>>;
