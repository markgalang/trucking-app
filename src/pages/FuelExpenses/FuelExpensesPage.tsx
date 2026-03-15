import { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Download, Pencil, PlusCircle, ReceiptText } from 'lucide-react';

import { ExpenseFormModal } from '@/components/features/ExpenseFormModal';
import { FuelRecordFormModal } from '@/components/features/FuelRecordFormModal';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable';
import { PageHeader } from '@/components/ui/PageHeader';
import { useAppState } from '@/hooks/useAppState';
import type { Expense, FuelRecord } from '@/types';
import { downloadCsv } from '@/utils/csv';
import { formatCompactCurrency, formatCurrency, formatDate, formatNumber } from '@/utils/formatters';
import { getExpenseTrendData, getFuelSummary, getFuelTrendData, getTruckById } from '@/utils/selectors';

export function FuelExpensesPage() {
  const { state, dispatch } = useAppState();
  const [editingFuel, setEditingFuel] = useState<FuelRecord | undefined>();
  const [editingExpense, setEditingExpense] = useState<Expense | undefined>();
  const [fuelModalOpen, setFuelModalOpen] = useState(false);
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);

  const summary = getFuelSummary(state);
  const fuelTrend = getFuelTrendData(state);
  const expenseTrend = getExpenseTrendData(state);

  const fuelRecords = useMemo(
    () => [...state.fuelRecords].sort((a, b) => b.date.localeCompare(a.date)),
    [state.fuelRecords],
  );
  const expenses = useMemo(
    () => [...state.expenses].sort((a, b) => b.date.localeCompare(a.date)),
    [state.expenses],
  );

  const fuelColumns: DataTableColumn<FuelRecord>[] = [
    {
      key: 'date',
      header: 'Date / truck',
      render: (record) => (
        <div>
          <p className="font-medium text-text">{formatDate(record.date)}</p>
          <p className="mt-1 text-xs text-muted">{getTruckById(state.trucks, record.truckId)?.plate ?? 'Unknown truck'}</p>
        </div>
      ),
    },
    {
      key: 'volume',
      header: 'Volume',
      render: (record) => (
        <div>
          <p className="font-medium text-text">
            {record.quantity} {record.unit}
          </p>
          <p className="mt-1 text-xs text-muted">@ {formatCurrency(record.pricePerUnit, true)}</p>
        </div>
      ),
    },
    {
      key: 'station',
      header: 'Station',
      render: (record) => (
        <div>
          <p className="font-medium text-text">{record.station}</p>
          <p className="mt-1 text-xs text-muted">{formatNumber(record.odometer)} mi</p>
        </div>
      ),
    },
    {
      key: 'cost',
      header: 'Cost',
      render: (record) => <span className="font-medium text-text">{formatCurrency(record.totalCost, true)}</span>,
    },
    {
      key: 'actions',
      header: '',
      className: 'w-[96px]',
      cellClassName: 'text-right',
      render: (record) => (
        <Button
          variant="ghost"
          className="h-9 rounded-full px-3"
          onClick={() => {
            setEditingFuel(record);
            setFuelModalOpen(true);
          }}
        >
          <Pencil className="h-4 w-4" />
        </Button>
      ),
    },
  ];

  const expenseColumns: DataTableColumn<Expense>[] = [
    {
      key: 'date',
      header: 'Date',
      render: (expense) => formatDate(expense.date),
    },
    {
      key: 'category',
      header: 'Category',
      render: (expense) => <Badge variant={expense.category === 'repairs' ? 'warning' : 'muted'}>{expense.category}</Badge>,
    },
    {
      key: 'description',
      header: 'Description',
      render: (expense) => (
        <div>
          <p className="font-medium text-text">{expense.description}</p>
          <p className="mt-1 text-xs text-muted">{expense.vendor}</p>
        </div>
      ),
    },
    {
      key: 'linked',
      header: 'Linked to',
      render: (expense) => (
        <div>
          <p className="text-sm text-text">{getTruckById(state.trucks, expense.truckId)?.plate ?? 'No truck'}</p>
          <p className="mt-1 text-xs text-muted">{expense.contractId ?? 'No contract'}</p>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (expense) => <span className="font-medium text-text">{formatCurrency(expense.amount)}</span>,
    },
    {
      key: 'actions',
      header: '',
      className: 'w-[96px]',
      cellClassName: 'text-right',
      render: (expense) => (
        <Button
          variant="ghost"
          className="h-9 rounded-full px-3"
          onClick={() => {
            setEditingExpense(expense);
            setExpenseModalOpen(true);
          }}
        >
          <Pencil className="h-4 w-4" />
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Fuel & Expenses"
        title="Cost tracking"
        description="Monitor fill-ups, vendor spend, and monthly operating cost trends without leaving the frontend workspace."
      />

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Fuel this month</p>
          <p className="mt-3 font-display text-3xl font-semibold text-text">{formatCurrency(summary.fuelThisMonth)}</p>
          <p className="mt-1 text-sm text-muted">Month-to-date fuel spend.</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Fuel this year</p>
          <p className="mt-3 font-display text-3xl font-semibold text-text">{formatCurrency(summary.fuelThisYear)}</p>
          <p className="mt-1 text-sm text-muted">Year-to-date fuel spend.</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Expenses this month</p>
          <p className="mt-3 font-display text-3xl font-semibold text-text">{formatCurrency(summary.expensesThisMonth)}</p>
          <p className="mt-1 text-sm text-muted">All logged operating costs.</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Maintenance this year</p>
          <p className="mt-3 font-display text-3xl font-semibold text-text">{formatCurrency(summary.maintenanceThisYear)}</p>
          <p className="mt-1 text-sm text-muted">Repairs, tires, and oil service.</p>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card className="p-5">
          <div className="mb-5">
            <h2 className="font-display text-xl font-semibold text-text">Fuel trend</h2>
            <p className="mt-1 text-sm text-muted">Six-month line of fuel outlay.</p>
          </div>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={fuelTrend}>
                <CartesianGrid stroke="rgba(148,163,184,0.2)" strokeDasharray="3 3" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} />
                <YAxis tickFormatter={(value) => formatCompactCurrency(Number(value))} tickLine={false} axisLine={false} />
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Line type="monotone" dataKey="value" stroke="rgb(var(--color-accent))" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="p-5">
          <div className="mb-5">
            <h2 className="font-display text-xl font-semibold text-text">Expense trend</h2>
            <p className="mt-1 text-sm text-muted">All logged expenses over the last six months.</p>
          </div>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={expenseTrend}>
                <CartesianGrid stroke="rgba(148,163,184,0.2)" strokeDasharray="3 3" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} />
                <YAxis tickFormatter={(value) => formatCompactCurrency(Number(value))} tickLine={false} axisLine={false} />
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Bar dataKey="value" radius={[10, 10, 0, 0]} fill="rgb(var(--color-warning))" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-text">Fuel log</h2>
            <p className="mt-1 text-sm text-muted">Recent fill-ups with odometer and station detail.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              variant="secondary"
              icon={<Download className="h-4 w-4" />}
              onClick={() =>
                downloadCsv(
                  'fuel-records.csv',
                  fuelRecords.map((record) => ({
                    Date: formatDate(record.date),
                    Truck: getTruckById(state.trucks, record.truckId)?.plate ?? '',
                    Quantity: `${record.quantity} ${record.unit}`,
                    'Price Per Unit': record.pricePerUnit,
                    Cost: record.totalCost,
                    Odometer: record.odometer,
                    Station: record.station,
                  })),
                )
              }
            >
              Export fuel CSV
            </Button>
            <Button
              icon={<PlusCircle className="h-4 w-4" />}
              onClick={() => {
                setEditingFuel(undefined);
                setFuelModalOpen(true);
              }}
            >
              Add fill-up
            </Button>
          </div>
        </div>
        <DataTable
          data={fuelRecords}
          columns={fuelColumns}
          keyExtractor={(record) => record.id}
          emptyTitle="No fuel records"
          emptyDescription="Log the first fill-up to start tracking truck fuel spend."
        />
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-text">Expense log</h2>
            <p className="mt-1 text-sm text-muted">Maintenance and operating costs across the fleet.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              variant="secondary"
              icon={<Download className="h-4 w-4" />}
              onClick={() =>
                downloadCsv(
                  'expenses.csv',
                  expenses.map((expense) => ({
                    Date: formatDate(expense.date),
                    Category: expense.category,
                    Description: expense.description,
                    Amount: expense.amount,
                    Vendor: expense.vendor,
                    Truck: getTruckById(state.trucks, expense.truckId)?.plate ?? '',
                    Contract: expense.contractId ?? '',
                  })),
                )
              }
            >
              Export expense CSV
            </Button>
            <Button
              icon={<ReceiptText className="h-4 w-4" />}
              onClick={() => {
                setEditingExpense(undefined);
                setExpenseModalOpen(true);
              }}
            >
              Add expense
            </Button>
          </div>
        </div>
        <DataTable
          data={expenses}
          columns={expenseColumns}
          keyExtractor={(expense) => expense.id}
          emptyTitle="No expense records"
          emptyDescription="Add maintenance or operating expenses to populate the ledger."
        />
      </div>

      <FuelRecordFormModal
        isOpen={fuelModalOpen}
        record={editingFuel}
        trucks={state.trucks}
        onClose={() => {
          setFuelModalOpen(false);
          setEditingFuel(undefined);
        }}
        onSubmit={(record) => {
          dispatch({ type: 'UPSERT_FUEL_RECORD', payload: record });
          setFuelModalOpen(false);
          setEditingFuel(undefined);
        }}
      />

      <ExpenseFormModal
        isOpen={expenseModalOpen}
        expense={editingExpense}
        trucks={state.trucks}
        contracts={state.contracts}
        onClose={() => {
          setExpenseModalOpen(false);
          setEditingExpense(undefined);
        }}
        onSubmit={(expense) => {
          dispatch({ type: 'UPSERT_EXPENSE', payload: expense });
          setExpenseModalOpen(false);
          setEditingExpense(undefined);
        }}
      />
    </div>
  );
}
