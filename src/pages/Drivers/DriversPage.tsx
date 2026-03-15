import { useDeferredValue, useMemo, useState } from 'react';
import { Archive, Download, IdCard, LayoutGrid, List, Pencil, Plus, Search, Truck, UserRound } from 'lucide-react';

import { DriverFormModal } from '@/components/features/DriverFormModal';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHeader } from '@/components/ui/PageHeader';
import { ProfileImage } from '@/components/ui/ProfileImage';
import { useAppState } from '@/hooks/useAppState';
import type { Driver } from '@/types';
import { downloadCsv } from '@/utils/csv';
import { formatDate } from '@/utils/formatters';
import { getDriverProfileImage, getTruckProfileImage } from '@/utils/profileMedia';
import { getDriverExpiryWarnings, getTruckById } from '@/utils/selectors';

function getStatusBadge(status: Driver['status']) {
  switch (status) {
    case 'active':
      return <Badge variant="success">Active</Badge>;
    case 'on-leave':
      return <Badge variant="warning">On leave</Badge>;
    default:
      return <Badge variant="muted">Archived</Badge>;
  }
}

export function DriversPage() {
  const { state, dispatch } = useAppState();
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'card' | 'list'>('card');
  const [editingDriver, setEditingDriver] = useState<Driver | undefined>();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const deferredSearch = useDeferredValue(search);

  const drivers = state.drivers.filter((driver) => !driver.archived);
  const warnings = getDriverExpiryWarnings(drivers);

  const filteredDrivers = useMemo(() => {
    const query = deferredSearch.trim().toLowerCase();
    return drivers.filter((driver) => {
      if (!query) {
        return true;
      }

      const truck = getTruckById(state.trucks, driver.assignedTruckId);
      return [driver.name, driver.licenseNumber, driver.phone, truck?.plate ?? '']
        .join(' ')
        .toLowerCase()
        .includes(query);
    });
  }, [deferredSearch, drivers, state.trucks]);

  const exportRows = filteredDrivers.map((driver) => ({
    Name: driver.name,
    License: driver.licenseNumber,
    'License Expiry': formatDate(driver.licenseExpiry),
    'Medical Expiry': formatDate(driver.medicalCardExpiry),
    Status: driver.status,
    Phone: driver.phone,
    'Assigned Truck': getTruckById(state.trucks, driver.assignedTruckId)?.plate ?? '',
  }));

  const columns: DataTableColumn<Driver>[] = [
    {
      key: 'driver',
      header: 'Driver',
      render: (driver) => (
        <div className="flex items-center gap-3">
          <ProfileImage src={getDriverProfileImage(driver)} alt={`${driver.name} profile`} size="sm" rounded="full" />
          <div>
            <p className="font-medium text-text">{driver.name}</p>
            <p className="mt-1 text-xs text-muted">{driver.phone}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (driver) => getStatusBadge(driver.status),
    },
    {
      key: 'license',
      header: 'Compliance',
      render: (driver) => (
        <div className="space-y-1">
          <p className="text-sm text-text">{driver.licenseNumber}</p>
          <p className="text-xs text-muted">Lic. {formatDate(driver.licenseExpiry)}</p>
          <p className="text-xs text-muted">Med. {formatDate(driver.medicalCardExpiry)}</p>
        </div>
      ),
    },
    {
      key: 'truck',
      header: 'Assigned truck',
      render: (driver) => {
        const truck = getTruckById(state.trucks, driver.assignedTruckId);
        return truck ? (
          <div className="flex items-center gap-3">
            <ProfileImage src={getTruckProfileImage(truck)} alt={`${truck.plate} truck profile`} size="sm" />
            <div>
              <p className="font-medium text-text">{truck.plate}</p>
              <p className="mt-1 text-xs text-muted">{truck.make} {truck.model}</p>
            </div>
          </div>
        ) : (
          <span className="text-sm text-muted">Unassigned</span>
        );
      },
    },
    {
      key: 'actions',
      header: '',
      className: 'w-[140px]',
      cellClassName: 'text-right',
      render: (driver) => (
        <div className="flex justify-end gap-2">
          <Button
            variant="ghost"
            className="h-9 rounded-full px-3"
            onClick={() => {
              setEditingDriver(driver);
              setIsModalOpen(true);
            }}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            className="h-9 rounded-full px-3 text-alert hover:bg-alert/10 hover:text-alert"
            onClick={() => dispatch({ type: 'ARCHIVE_DRIVER', payload: driver.id })}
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
        eyebrow="Drivers / Personnel"
        title="Driver roster"
        description="Track driver assignments, license compliance, medical cards, and staffing availability."
        actions={
          <>
            <Button
              variant="secondary"
              icon={<Download className="h-4 w-4" />}
              onClick={() => downloadCsv('drivers-summary.csv', exportRows)}
            >
              Export CSV
            </Button>
            <Button
              icon={<Plus className="h-4 w-4" />}
              onClick={() => {
                setEditingDriver(undefined);
                setIsModalOpen(true);
              }}
            >
              Add driver
            </Button>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Total drivers</p>
          <p className="mt-3 font-display text-3xl font-semibold text-text">{drivers.length}</p>
          <p className="mt-1 text-sm text-muted">Active roster and reserves.</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Assigned today</p>
          <p className="mt-3 font-display text-3xl font-semibold text-text">
            {drivers.filter((driver) => Boolean(driver.assignedTruckId)).length}
          </p>
          <p className="mt-1 text-sm text-muted">Drivers linked to a current truck.</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Compliance warnings</p>
          <p className="mt-3 font-display text-3xl font-semibold text-text">{warnings.length}</p>
          <p className="mt-1 text-sm text-muted">License or medical card due within 30 days.</p>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_360px]">
        <div className="space-y-4">
          <Card className="p-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <label className="flex items-center gap-3 rounded-2xl border border-border bg-surfaceAlt/70 px-4 py-3 lg:flex-1">
                <Search className="h-4 w-4 text-muted" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by driver, license, phone, or truck..."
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
            filteredDrivers.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredDrivers.map((driver) => {
                const warning = warnings.find((entry) => entry.driver.id === driver.id);
                const truck = getTruckById(state.trucks, driver.assignedTruckId);

                return (
                  <Card key={driver.id} className="overflow-hidden p-0">
                    <div className="bg-gradient-to-br from-accentSoft to-surfaceAlt p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-4">
                          <ProfileImage
                            src={getDriverProfileImage(driver)}
                            alt={`${driver.name} profile`}
                            size="lg"
                            rounded="full"
                          />
                          <div>
                            <p className="font-display text-xl font-semibold text-text">{driver.name}</p>
                            <p className="mt-1 text-sm text-muted">{driver.phone}</p>
                          </div>
                        </div>
                        {getStatusBadge(driver.status)}
                      </div>
                    </div>

                    <div className="space-y-4 p-5">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="rounded-2xl border border-border/70 bg-surfaceAlt/60 p-3">
                          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Compliance overview</p>
                          <div className="mt-2 space-y-1 text-sm text-muted">
                            <p>License: {driver.licenseNumber}</p>
                            <p>License exp.: {formatDate(driver.licenseExpiry)}</p>
                            <p>Medical exp.: {formatDate(driver.medicalCardExpiry)}</p>
                          </div>
                        </div>

                        <div className="rounded-2xl border border-border/70 bg-surfaceAlt/60 p-3">
                          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Dispatch overview</p>
                          {truck ? (
                            <div className="mt-2 flex items-center gap-3">
                              <ProfileImage src={getTruckProfileImage(truck)} alt={`${truck.plate} truck profile`} size="sm" />
                              <div className="text-sm text-muted">
                                <p className="font-medium text-text">{truck.plate}</p>
                                <p>{truck.make} {truck.model}</p>
                              </div>
                            </div>
                          ) : (
                            <p className="mt-2 text-sm text-muted">Currently unassigned to a truck.</p>
                          )}
                          <p className="mt-3 text-sm text-muted">
                            {warning
                              ? `Attention needed in ${Math.min(warning.licenseDays, warning.medicalDays)} days.`
                              : 'Documents are currently in a safe window.'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <div className="text-xs text-muted">
                          {driver.email || 'No email on file'}
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            className="h-9 rounded-full px-3"
                            onClick={() => {
                              setEditingDriver(driver);
                              setIsModalOpen(true);
                            }}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            className="h-9 rounded-full px-3 text-alert hover:bg-alert/10 hover:text-alert"
                            onClick={() => dispatch({ type: 'ARCHIVE_DRIVER', payload: driver.id })}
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
                title="No drivers found"
                description="Adjust the search or add a driver to populate the personnel roster."
              />
            )
          ) : (
            <DataTable
              data={filteredDrivers}
              columns={columns}
              keyExtractor={(driver) => driver.id}
              emptyTitle="No drivers found"
              emptyDescription="Adjust the search or add a driver to populate the personnel roster."
            />
          )}
        </div>

        <Card className="p-5">
          <div className="flex items-center gap-3">
            <IdCard className="h-5 w-5 text-warning" />
            <div>
              <h2 className="font-display text-xl font-semibold text-text">Expiry warnings</h2>
              <p className="mt-1 text-sm text-muted">Prioritize compliance renewals before dispatch blocks.</p>
            </div>
          </div>
          <div className="mt-5 space-y-3">
            {warnings.map(({ driver, licenseDays, medicalDays }) => (
              <div key={driver.id} className="rounded-2xl border border-border/70 bg-surfaceAlt/60 p-4">
                <div className="flex items-center gap-3">
                  <ProfileImage src={getDriverProfileImage(driver)} alt={`${driver.name} profile`} size="md" rounded="full" />
                  <div>
                    <p className="font-medium text-text">{driver.name}</p>
                    <div className="mt-2 space-y-1 text-sm text-muted">
                      <p>License: {licenseDays} days remaining</p>
                      <p>Medical card: {medicalDays} days remaining</p>
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-2 text-xs text-muted">
                  <Truck className="h-3.5 w-3.5" />
                  {getTruckById(state.trucks, driver.assignedTruckId)?.plate ?? 'Unassigned'}
                </div>
              </div>
            ))}
            {!warnings.length ? (
              <div className="rounded-2xl border border-border/70 bg-surfaceAlt/60 p-4 text-sm text-muted">
                No driver documents are approaching expiry.
              </div>
            ) : null}
          </div>
          <div className="mt-6 rounded-2xl border border-border/70 bg-surfaceAlt/60 p-4">
            <div className="flex items-center gap-2">
              <UserRound className="h-4 w-4 text-accent" />
              <p className="text-sm font-medium text-text">Dispatch-ready staffing</p>
            </div>
            <p className="mt-2 text-sm text-muted">
              {drivers.filter((driver) => driver.status === 'active' && !driver.assignedTruckId).length} active drivers are unassigned and available for new loads.
            </p>
          </div>
        </Card>
      </div>

      <DriverFormModal
        isOpen={isModalOpen}
        driver={editingDriver}
        trucks={state.trucks}
        onClose={() => {
          setIsModalOpen(false);
          setEditingDriver(undefined);
        }}
        onSubmit={(driver) => {
          dispatch({ type: 'UPSERT_DRIVER', payload: driver });
          setIsModalOpen(false);
          setEditingDriver(undefined);
        }}
      />
    </div>
  );
}
