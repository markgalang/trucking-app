import { useDeferredValue, useMemo, useState } from 'react';
import { Archive, Download, LayoutGrid, List, Pencil, Plus, Search, Truck, UserRound, Wrench } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';

import { TruckFormModal } from '@/components/features/TruckFormModal';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHeader } from '@/components/ui/PageHeader';
import { ProfileImage } from '@/components/ui/ProfileImage';
import { useAppState } from '@/hooks/useAppState';
import type { Truck as TruckType } from '@/types';
import { downloadCsv } from '@/utils/csv';
import { formatCurrency, formatDate, formatNumber } from '@/utils/formatters';
import { getDriverProfileImage, getTruckProfileImage } from '@/utils/profileMedia';
import { getCurrentDriverForTruck } from '@/utils/selectors';

function getStatusBadge(status: TruckType['status']) {
  switch (status) {
    case 'active':
      return <Badge variant="success">Active</Badge>;
    case 'in-repair':
      return <Badge variant="warning">In repair</Badge>;
    default:
      return <Badge variant="muted">Inactive</Badge>;
  }
}

export function TrucksPage() {
  const { state, dispatch } = useAppState();
  const navigate = useNavigate();
  const { truckId } = useParams();
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'card' | 'list'>('card');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTruck, setEditingTruck] = useState<TruckType | undefined>();
  const deferredSearch = useDeferredValue(search);

  const trucks = state.trucks.filter((truck) => !truck.archived);
  const selectedTruck = state.trucks.find((truck) => truck.id === truckId && !truck.archived);
  const selectedDriver = selectedTruck ? getCurrentDriverForTruck(selectedTruck.id, state.drivers) : undefined;

  const filteredTrucks = useMemo(() => {
    const query = deferredSearch.trim().toLowerCase();
    return trucks
      .filter((truck) => {
        if (!query) {
          return true;
        }

        const currentDriver = getCurrentDriverForTruck(truck.id, state.drivers);
        return [truck.plate, truck.make, truck.model, currentDriver?.name ?? '']
          .join(' ')
          .toLowerCase()
          .includes(query);
      })
      .sort((a, b) => a.plate.localeCompare(b.plate));
  }, [deferredSearch, state.drivers, trucks]);

  const maintenanceHistory = selectedTruck
    ? state.expenses
        .filter(
          (expense) =>
            expense.truckId === selectedTruck.id && ['repairs', 'tires', 'oil'].includes(expense.category),
        )
        .sort((a, b) => b.date.localeCompare(a.date))
    : [];

  const fuelHistory = selectedTruck
    ? state.fuelRecords.filter((record) => record.truckId === selectedTruck.id).sort((a, b) => b.date.localeCompare(a.date))
    : [];

  const exportRows = filteredTrucks.map((truck) => {
    const driver = getCurrentDriverForTruck(truck.id, state.drivers);
    return {
      Plate: truck.plate,
      Make: truck.make,
      Model: truck.model,
      Year: truck.year,
      Status: truck.status,
      Driver: driver?.name ?? '',
      Odometer: truck.odometer,
      VIN: truck.vin,
    };
  });

  const truckColumns: DataTableColumn<TruckType>[] = [
    {
      key: 'plate',
      header: 'Truck',
      render: (truck) => (
        <div className="flex items-center gap-3">
          <ProfileImage src={getTruckProfileImage(truck)} alt={`${truck.plate} truck profile`} size="sm" />
          <div>
            <p className="font-medium text-text">{truck.plate}</p>
            <p className="mt-1 text-xs text-muted">
              {truck.make} {truck.model} • {truck.year}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (truck) => getStatusBadge(truck.status),
    },
    {
      key: 'driver',
      header: 'Driver',
      render: (truck) => {
        const driver = getCurrentDriverForTruck(truck.id, state.drivers);
        return driver ? (
          <div className="flex items-center gap-3">
            <ProfileImage src={getDriverProfileImage(driver)} alt={`${driver.name} profile`} size="sm" rounded="full" />
            <div>
              <p className="font-medium text-text">{driver.name}</p>
              <p className="mt-1 text-xs text-muted">{driver.phone}</p>
            </div>
          </div>
        ) : (
          <span className="text-sm text-muted">Unassigned</span>
        );
      },
    },
    {
      key: 'overview',
      header: 'Overview',
      render: (truck) => {
        const lastFuelRecord = state.fuelRecords
          .filter((record) => record.truckId === truck.id)
          .sort((a, b) => b.date.localeCompare(a.date))[0];
        return (
          <div className="space-y-1">
            <p className="text-sm text-text">{formatNumber(truck.odometer)} mi</p>
            <p className="text-xs text-muted">Last fuel: {lastFuelRecord ? formatDate(lastFuelRecord.date, 'MMM d') : 'No record'}</p>
          </div>
        );
      },
    },
    {
      key: 'actions',
      header: '',
      className: 'w-[140px]',
      cellClassName: 'text-right',
      render: (truck) => (
        <div className="flex justify-end gap-2">
          <Button
            variant="ghost"
            className="h-9 rounded-full px-3"
            onClick={(event) => {
              event.stopPropagation();
              setEditingTruck(truck);
              setIsModalOpen(true);
            }}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            className="h-9 rounded-full px-3 text-alert hover:bg-alert/10 hover:text-alert"
            onClick={(event) => {
              event.stopPropagation();
              dispatch({ type: 'ARCHIVE_TRUCK', payload: truck.id });
              if (truck.id === selectedTruck?.id) {
                navigate('/trucks');
              }
            }}
          >
            <Archive className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Fleet / Trucks"
        title="Truck registry"
        description="Manage tractors, operating status, odometer readings, and maintenance-ready detail views."
        actions={
          <>
            <Button
              variant="secondary"
              icon={<Download className="h-4 w-4" />}
              onClick={() => downloadCsv('trucks-summary.csv', exportRows)}
            >
              Export CSV
            </Button>
            <Button
              icon={<Plus className="h-4 w-4" />}
              onClick={() => {
                setEditingTruck(undefined);
                setIsModalOpen(true);
              }}
            >
              Add truck
            </Button>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Fleet units</p>
          <p className="mt-3 font-display text-3xl font-semibold text-text">{trucks.length}</p>
          <p className="mt-1 text-sm text-muted">All active and reserve tractors.</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Active trucks</p>
          <p className="mt-3 font-display text-3xl font-semibold text-text">
            {trucks.filter((truck) => truck.status === 'active').length}
          </p>
          <p className="mt-1 text-sm text-muted">Ready for dispatch right now.</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Units in repair</p>
          <p className="mt-3 font-display text-3xl font-semibold text-text">
            {trucks.filter((truck) => truck.status === 'in-repair').length}
          </p>
          <p className="mt-1 text-sm text-muted">Requires maintenance attention.</p>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)]">
        <div className="space-y-4">
          <Card className="p-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <label className="flex items-center gap-3 rounded-2xl border border-border bg-surfaceAlt/70 px-4 py-3 lg:flex-1">
                <Search className="h-4 w-4 text-muted" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by plate, model, make, or driver..."
                  className="w-full bg-transparent text-sm text-text outline-none placeholder:text-muted"
                />
              </label>
              <div className="flex items-center gap-2 self-end lg:self-auto">
                <Button
                  variant={viewMode === 'card' ? 'primary' : 'secondary'}
                  className="h-11 rounded-full px-4"
                  icon={<LayoutGrid className="h-4 w-4" />}
                  onClick={() => setViewMode('card')}
                >
                  Cards
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'primary' : 'secondary'}
                  className="h-11 rounded-full px-4"
                  icon={<List className="h-4 w-4" />}
                  onClick={() => setViewMode('list')}
                >
                  List
                </Button>
              </div>
            </div>
          </Card>
          {viewMode === 'card' ? (
            filteredTrucks.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredTrucks.map((truck) => {
                const driver = getCurrentDriverForTruck(truck.id, state.drivers);
                const truckMaintenanceCost = state.expenses
                  .filter(
                    (expense) =>
                      expense.truckId === truck.id && ['repairs', 'tires', 'oil'].includes(expense.category),
                  )
                  .reduce((total, expense) => total + expense.amount, 0);
                const lastFuelRecord = state.fuelRecords
                  .filter((record) => record.truckId === truck.id)
                  .sort((a, b) => b.date.localeCompare(a.date))[0];

                return (
                  <Card
                    key={truck.id}
                    className={`cursor-pointer overflow-hidden p-0 transition hover:border-accent/40 hover:shadow-[0_24px_50px_-28px_rgba(14,116,144,0.65)] ${
                      selectedTruck?.id === truck.id ? 'border-accent/70 ring-1 ring-accent/30' : ''
                    }`}
                    onClick={() => navigate(`/trucks/${truck.id}`)}
                  >
                    <ProfileImage
                      src={getTruckProfileImage(truck)}
                      alt={`${truck.plate} truck profile`}
                      size="xl"
                      className="h-44 w-full max-w-none rounded-none border-0"
                    />
                    <div className="space-y-4 p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-display text-xl font-semibold text-text">
                            {truck.plate}
                          </p>
                          <p className="mt-1 text-sm text-muted">
                            {truck.make} {truck.model} • {truck.year}
                          </p>
                        </div>
                        {getStatusBadge(truck.status)}
                      </div>

                      <p className="line-clamp-2 text-sm leading-6 text-muted">{truck.notes}</p>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="rounded-2xl border border-border/70 bg-surfaceAlt/60 p-3">
                          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Assigned driver</p>
                          {driver ? (
                            <div className="mt-2 flex items-center gap-3">
                              <ProfileImage
                                src={getDriverProfileImage(driver)}
                                alt={`${driver.name} profile`}
                                size="sm"
                                rounded="full"
                              />
                              <div>
                                <p className="text-sm font-medium text-text">{driver.name}</p>
                                <p className="text-xs text-muted">{driver.phone}</p>
                              </div>
                            </div>
                          ) : (
                            <p className="mt-2 text-sm text-muted">No current assignment</p>
                          )}
                        </div>

                        <div className="rounded-2xl border border-border/70 bg-surfaceAlt/60 p-3">
                          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Operational overview</p>
                          <div className="mt-2 space-y-1 text-sm text-muted">
                            <p>Odometer: {formatNumber(truck.odometer)} mi</p>
                            <p>Maint. logged: {formatCurrency(truckMaintenanceCost)}</p>
                            <p>
                              Last fuel: {lastFuelRecord ? formatDate(lastFuelRecord.date, 'MMM d') : 'No record'}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <div className="text-xs text-muted">VIN {truck.vin}</div>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            className="h-9 rounded-full px-3"
                            onClick={(event) => {
                              event.stopPropagation();
                              setEditingTruck(truck);
                              setIsModalOpen(true);
                            }}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            className="h-9 rounded-full px-3 text-alert hover:bg-alert/10 hover:text-alert"
                            onClick={(event) => {
                              event.stopPropagation();
                              dispatch({ type: 'ARCHIVE_TRUCK', payload: truck.id });
                              if (truck.id === selectedTruck?.id) {
                                navigate('/trucks');
                              }
                            }}
                          >
                            <Archive className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
            ) : (
              <EmptyState
                title="No trucks found"
                description="Adjust the search or add a new truck to start building the fleet registry."
              />
            )
          ) : (
            <DataTable
              data={filteredTrucks}
              columns={truckColumns}
              keyExtractor={(truck) => truck.id}
              onRowClick={(truck) => navigate(`/trucks/${truck.id}`)}
              emptyTitle="No trucks found"
              emptyDescription="Adjust the search or add a new truck to start building the fleet registry."
            />
          )}
        </div>

        {selectedTruck ? (
          <Card className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex flex-1 flex-wrap items-start gap-4">
                <ProfileImage
                  src={getTruckProfileImage(selectedTruck)}
                  alt={`${selectedTruck.plate} truck profile`}
                  size="xl"
                  className="h-40 w-full max-w-[280px]"
                />
                <div className="flex-1">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent">Truck detail</p>
                  <h2 className="mt-2 font-display text-2xl font-semibold text-text">
                    {selectedTruck.plate} · {selectedTruck.make} {selectedTruck.model}
                  </h2>
                  <p className="mt-2 text-sm text-muted">{selectedTruck.notes}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  icon={<Pencil className="h-4 w-4" />}
                  onClick={() => {
                    setEditingTruck(selectedTruck);
                    setIsModalOpen(true);
                  }}
                >
                  Edit
                </Button>
              </div>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <Card className="border-dashed p-4">
                <div className="flex items-center gap-3">
                  <Truck className="h-4 w-4 text-accent" />
                  <span className="text-sm font-medium text-text">Status and mileage</span>
                </div>
                <div className="mt-3 space-y-2 text-sm text-muted">
                  <p>Status: {selectedTruck.status}</p>
                  <p>Year: {selectedTruck.year}</p>
                  <p>Odometer: {formatNumber(selectedTruck.odometer)} mi</p>
                  <p>VIN: {selectedTruck.vin}</p>
                </div>
              </Card>
              <Card className="border-dashed p-4">
                <div className="flex items-center gap-3">
                  <UserRound className="h-4 w-4 text-accent" />
                  <span className="text-sm font-medium text-text">Current assignment</span>
                </div>
                {selectedDriver ? (
                  <div className="mt-3 flex items-center gap-3">
                    <ProfileImage
                      src={getDriverProfileImage(selectedDriver)}
                      alt={`${selectedDriver.name} profile`}
                      size="md"
                      rounded="full"
                    />
                    <div className="space-y-1 text-sm text-muted">
                      <p className="text-text">{selectedDriver.name}</p>
                      <p>{selectedDriver.phone}</p>
                    </div>
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-muted">No driver is currently assigned.</p>
                )}
              </Card>
            </div>

            <div className="mt-6 space-y-6">
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <Wrench className="h-4 w-4 text-warning" />
                  <h3 className="font-display text-lg font-semibold text-text">Service history</h3>
                </div>
                <div className="space-y-3">
                  {maintenanceHistory.slice(0, 5).map((expense) => (
                    <div key={expense.id} className="rounded-2xl border border-border/70 bg-surfaceAlt/60 p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="font-medium text-text">{expense.description}</p>
                          <p className="mt-1 text-sm text-muted">
                            {formatDate(expense.date)} • {expense.vendor}
                          </p>
                        </div>
                        <p className="text-sm font-semibold text-text">{formatCurrency(expense.amount)}</p>
                      </div>
                    </div>
                  ))}
                  {!maintenanceHistory.length ? (
                    <p className="text-sm text-muted">No service history has been logged for this truck yet.</p>
                  ) : null}
                </div>
              </div>

              <div>
                <div className="mb-3 flex items-center gap-2">
                  <Truck className="h-4 w-4 text-accent" />
                  <h3 className="font-display text-lg font-semibold text-text">Driver history</h3>
                </div>
                <div className="space-y-3">
                  {selectedTruck.driverHistory
                    .slice()
                    .reverse()
                    .map((entry) => (
                      <div key={`${entry.driverId}-${entry.assignedDate}`} className="rounded-2xl border border-border/70 bg-surfaceAlt/60 p-4">
                        <p className="font-medium text-text">{entry.driverNameSnapshot}</p>
                        <p className="mt-1 text-sm text-muted">
                          Assigned {formatDate(entry.assignedDate)}
                          {entry.unassignedDate ? ` • Released ${formatDate(entry.unassignedDate)}` : ' • Current'}
                        </p>
                      </div>
                    ))}
                  {!selectedTruck.driverHistory.length ? (
                    <p className="text-sm text-muted">No assignment history has been recorded yet.</p>
                  ) : null}
                </div>
              </div>

              <div>
                <div className="mb-3 flex items-center gap-2">
                  <Truck className="h-4 w-4 text-accent" />
                  <h3 className="font-display text-lg font-semibold text-text">Fuel history</h3>
                </div>
                <div className="space-y-3">
                  {fuelHistory.slice(0, 5).map((record) => (
                    <div key={record.id} className="rounded-2xl border border-border/70 bg-surfaceAlt/60 p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="font-medium text-text">{record.station}</p>
                          <p className="mt-1 text-sm text-muted">
                            {formatDate(record.date)} • {record.quantity} {record.unit} • {formatNumber(record.odometer)} mi
                          </p>
                        </div>
                        <p className="text-sm font-semibold text-text">{formatCurrency(record.totalCost, true)}</p>
                      </div>
                    </div>
                  ))}
                  {!fuelHistory.length ? <p className="text-sm text-muted">No fuel history has been logged yet.</p> : null}
                </div>
              </div>
            </div>
          </Card>
        ) : (
          <EmptyState
            title="Select a truck"
            description="Open a unit from the registry to inspect service history, fuel activity, and assignment history."
          />
        )}
      </div>

      <TruckFormModal
        isOpen={isModalOpen}
        truck={editingTruck}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTruck(undefined);
        }}
        onSubmit={(truck) => {
          dispatch({ type: 'UPSERT_TRUCK', payload: truck });
          setIsModalOpen(false);
          setEditingTruck(undefined);
          navigate(`/trucks/${truck.id}`);
        }}
      />
    </div>
  );
}
