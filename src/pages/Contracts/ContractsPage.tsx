import { useDeferredValue, useMemo, useState } from 'react';
import { ClipboardList, Download, Pencil, Plus, Search } from 'lucide-react';

import { ContractFormModal } from '@/components/features/ContractFormModal';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable';
import { PageHeader } from '@/components/ui/PageHeader';
import { useAppState } from '@/hooks/useAppState';
import type { Contract } from '@/types';
import { downloadCsv } from '@/utils/csv';
import { formatCurrency, formatDate } from '@/utils/formatters';
import {
  getContractAlerts,
  getContractCost,
  getContractMargin,
  getContractsSummary,
  getDriverById,
  getTruckById,
} from '@/utils/selectors';

function statusBadge(status: Contract['status']) {
  switch (status) {
    case 'pending':
      return <Badge variant="muted">Pending</Badge>;
    case 'loaded':
      return <Badge variant="warning">Loaded</Badge>;
    case 'in-transit':
      return <Badge variant="default">In transit</Badge>;
    default:
      return <Badge variant="success">Delivered</Badge>;
  }
}

function paymentBadge(status: Contract['paymentStatus']) {
  switch (status) {
    case 'paid':
      return <Badge variant="success">Paid</Badge>;
    case 'partial':
      return <Badge variant="warning">Partial</Badge>;
    case 'overdue':
      return <Badge variant="danger">Overdue</Badge>;
    default:
      return <Badge variant="muted">Unpaid</Badge>;
  }
}

export function ContractsPage() {
  const { state, dispatch } = useAppState();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | Contract['status']>('all');
  const [editingContract, setEditingContract] = useState<Contract | undefined>();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const deferredSearch = useDeferredValue(search);
  const summary = getContractsSummary(state);
  const overdueContracts = getContractAlerts(state);
  const contracts = state.contracts.filter((contract) => !contract.archived);

  const filteredContracts = useMemo(() => {
    const query = deferredSearch.trim().toLowerCase();
    return contracts.filter((contract) => {
      if (statusFilter !== 'all' && contract.status !== statusFilter) {
        return false;
      }

      if (!query) {
        return true;
      }

      const driver = getDriverById(state.drivers, contract.driverId);
      const truck = getTruckById(state.trucks, contract.truckId);
      return [contract.loadNumber, contract.customer, contract.origin, contract.destination, driver?.name ?? '', truck?.plate ?? '']
        .join(' ')
        .toLowerCase()
        .includes(query);
    });
  }, [contracts, deferredSearch, state.drivers, state.trucks, statusFilter]);

  const columns: DataTableColumn<Contract>[] = [
    {
      key: 'load',
      header: 'Load',
      render: (contract) => (
        <div>
          <p className="font-medium text-text">{contract.loadNumber}</p>
          <p className="mt-1 text-xs text-muted">{contract.customer}</p>
        </div>
      ),
    },
    {
      key: 'route',
      header: 'Route',
      render: (contract) => (
        <div>
          <p className="font-medium text-text">{contract.origin}</p>
          <p className="mt-1 text-xs text-muted">{contract.destination}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (contract) => (
        <div className="space-y-2">
          {statusBadge(contract.status)}
          <select
            value={contract.status}
            onChange={(event) =>
              dispatch({
                type: 'UPDATE_CONTRACT_STATUS',
                payload: { id: contract.id, status: event.target.value as Contract['status'] },
              })
            }
            className="h-9 rounded-xl border border-border bg-surfaceAlt px-3 text-xs text-text outline-none"
          >
            <option value="pending">Pending</option>
            <option value="loaded">Loaded</option>
            <option value="in-transit">In transit</option>
            <option value="delivered">Delivered</option>
          </select>
        </div>
      ),
    },
    {
      key: 'assignment',
      header: 'Truck / driver',
      render: (contract) => (
        <div>
          <p className="font-medium text-text">{getTruckById(state.trucks, contract.truckId)?.plate ?? 'Unassigned'}</p>
          <p className="mt-1 text-xs text-muted">{getDriverById(state.drivers, contract.driverId)?.name ?? 'No driver'}</p>
        </div>
      ),
    },
    {
      key: 'financials',
      header: 'Financials',
      render: (contract) => {
        const cost = getContractCost(contract, state.expenses);
        const margin = getContractMargin(contract, state.expenses);
        return (
          <div className="space-y-1">
            <p className="font-medium text-text">{formatCurrency(contract.revenue)}</p>
            <p className="text-xs text-muted">Cost {formatCurrency(cost)} • Margin {formatCurrency(margin)}</p>
          </div>
        );
      },
    },
    {
      key: 'payment',
      header: 'Payment',
      render: (contract) => paymentBadge(contract.paymentStatus),
    },
    {
      key: 'actions',
      header: '',
      className: 'w-[96px]',
      cellClassName: 'text-right',
      render: (contract) => (
        <Button
          variant="ghost"
          className="h-9 rounded-full px-3"
          onClick={() => {
            setEditingContract(contract);
            setIsModalOpen(true);
          }}
        >
          <Pencil className="h-4 w-4" />
        </Button>
      ),
    },
  ];

  const exportRows = filteredContracts.map((contract) => ({
    'Load #': contract.loadNumber,
    Customer: contract.customer,
    Origin: contract.origin,
    Destination: contract.destination,
    Status: contract.status,
    Truck: getTruckById(state.trucks, contract.truckId)?.plate ?? '',
    Driver: getDriverById(state.drivers, contract.driverId)?.name ?? '',
    Revenue: contract.revenue,
    Cost: getContractCost(contract, state.expenses),
    Margin: getContractMargin(contract, state.expenses),
    Payment: contract.paymentStatus,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Contracts / Loads"
        title="Load board"
        description="Coordinate shipments, update status workflows, and keep revenue visibility close to dispatch operations."
        actions={
          <>
            <Button
              variant="secondary"
              icon={<Download className="h-4 w-4" />}
              onClick={() => downloadCsv('contracts-summary.csv', exportRows)}
            >
              Export CSV
            </Button>
            <Button
              icon={<Plus className="h-4 w-4" />}
              onClick={() => {
                setEditingContract(undefined);
                setIsModalOpen(true);
              }}
            >
              Add contract
            </Button>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Active contracts</p>
          <p className="mt-3 font-display text-3xl font-semibold text-text">{summary.activeContracts}</p>
          <p className="mt-1 text-sm text-muted">Still in the dispatch workflow.</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Delivered</p>
          <p className="mt-3 font-display text-3xl font-semibold text-text">{summary.deliveredContracts}</p>
          <p className="mt-1 text-sm text-muted">Completed loads this cycle.</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Booked revenue</p>
          <p className="mt-3 font-display text-3xl font-semibold text-text">{formatCurrency(summary.bookedRevenue)}</p>
          <p className="mt-1 text-sm text-muted">Across all open and closed contracts.</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Open receivables</p>
          <p className="mt-3 font-display text-3xl font-semibold text-text">{formatCurrency(summary.receivables)}</p>
          <p className="mt-1 text-sm text-muted">Loads not fully paid yet.</p>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_360px]">
        <div className="space-y-4">
          <Card className="grid gap-4 p-4 md:grid-cols-[1fr_220px]">
            <label className="flex items-center gap-3 rounded-2xl border border-border bg-surfaceAlt/70 px-4 py-3">
              <Search className="h-4 w-4 text-muted" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by load, customer, route, truck, or driver..."
                className="w-full bg-transparent text-sm text-text outline-none placeholder:text-muted"
              />
            </label>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as typeof statusFilter)}
              className="h-[50px] rounded-2xl border border-border bg-surfaceAlt/70 px-4 text-sm text-text outline-none"
            >
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="loaded">Loaded</option>
              <option value="in-transit">In transit</option>
              <option value="delivered">Delivered</option>
            </select>
          </Card>
          <DataTable
            data={filteredContracts}
            columns={columns}
            keyExtractor={(contract) => contract.id}
            emptyTitle="No contracts found"
            emptyDescription="Change the filters or create a new contract to populate the load board."
          />
        </div>

        <Card className="p-5">
          <div className="flex items-center gap-3">
            <ClipboardList className="h-5 w-5 text-warning" />
            <div>
              <h2 className="font-display text-xl font-semibold text-text">Receivable alerts</h2>
              <p className="mt-1 text-sm text-muted">Delivered loads with overdue payment status.</p>
            </div>
          </div>
          <div className="mt-5 space-y-3">
            {overdueContracts.map((contract) => (
              <div key={contract.id} className="rounded-2xl border border-border/70 bg-surfaceAlt/60 p-4">
                <p className="font-medium text-text">{contract.loadNumber}</p>
                <p className="mt-1 text-sm text-muted">{contract.customer}</p>
                <p className="mt-2 text-sm text-muted">
                  Delivered {formatDate(contract.deliveryDate)} • {formatCurrency(contract.revenue)}
                </p>
              </div>
            ))}
            {!overdueContracts.length ? (
              <div className="rounded-2xl border border-border/70 bg-surfaceAlt/60 p-4 text-sm text-muted">
                No overdue contract payments are flagged.
              </div>
            ) : null}
          </div>
        </Card>
      </div>

      <ContractFormModal
        isOpen={isModalOpen}
        contract={editingContract}
        trucks={state.trucks}
        drivers={state.drivers}
        onClose={() => {
          setIsModalOpen(false);
          setEditingContract(undefined);
        }}
        onSubmit={(contract) => {
          dispatch({ type: 'UPSERT_CONTRACT', payload: contract });
          setIsModalOpen(false);
          setEditingContract(undefined);
        }}
      />
    </div>
  );
}
