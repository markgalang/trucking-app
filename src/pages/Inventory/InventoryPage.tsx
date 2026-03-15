import { useDeferredValue, useMemo, useState } from 'react';
import { Archive, Download, Package, Pencil, Plus, PlusCircle, Search } from 'lucide-react';

import { InventoryTransactionModal } from '@/components/features/InventoryTransactionModal';
import { PartFormModal } from '@/components/features/PartFormModal';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable';
import { PageHeader } from '@/components/ui/PageHeader';
import { useAppState } from '@/hooks/useAppState';
import type { InventoryTransaction, Part } from '@/types';
import { downloadCsv } from '@/utils/csv';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { getInventorySummary, getLowStockParts } from '@/utils/selectors';

export function InventoryPage() {
  const { state, dispatch } = useAppState();
  const [search, setSearch] = useState('');
  const [editingPart, setEditingPart] = useState<Part | undefined>();
  const [transactionPart, setTransactionPart] = useState<Part | undefined>();
  const [partModalOpen, setPartModalOpen] = useState(false);
  const [transactionModalOpen, setTransactionModalOpen] = useState(false);
  const deferredSearch = useDeferredValue(search);

  const parts = state.parts.filter((part) => !part.archived);
  const recentTransactions = useMemo(
    () => [...state.inventoryTransactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8),
    [state.inventoryTransactions],
  );
  const summary = getInventorySummary(parts);
  const lowStockParts = getLowStockParts(parts);

  const filteredParts = useMemo(() => {
    const query = deferredSearch.trim().toLowerCase();
    return parts.filter((part) => {
      if (!query) {
        return true;
      }

      return [part.name, part.sku, part.category, part.supplier].join(' ').toLowerCase().includes(query);
    });
  }, [deferredSearch, parts]);

  const columns: DataTableColumn<Part>[] = [
    {
      key: 'name',
      header: 'Part',
      render: (part) => (
        <div>
          <p className="font-medium text-text">{part.name}</p>
          <p className="mt-1 text-xs text-muted">{part.sku}</p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (part) => <Badge variant="muted">{part.category}</Badge>,
    },
    {
      key: 'stock',
      header: 'Stock',
      render: (part) => (
        <div>
          <p className="font-medium text-text">{part.stockLevel}</p>
          <p className="mt-1 text-xs text-muted">Reorder at {part.reorderLevel}</p>
        </div>
      ),
    },
    {
      key: 'cost',
      header: 'Value',
      render: (part) => (
        <div>
          <p className="font-medium text-text">{formatCurrency(part.unitCost, true)}</p>
          <p className="mt-1 text-xs text-muted">Stock value {formatCurrency(part.stockLevel * part.unitCost)}</p>
        </div>
      ),
    },
    {
      key: 'supplier',
      header: 'Supplier',
      render: (part) => part.supplier,
    },
    {
      key: 'actions',
      header: '',
      className: 'w-[170px]',
      cellClassName: 'text-right',
      render: (part) => (
        <div className="flex justify-end gap-2">
          <Button
            variant="ghost"
            className="h-9 rounded-full px-3"
            onClick={() => {
              setTransactionPart(part);
              setTransactionModalOpen(true);
            }}
          >
            <PlusCircle className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            className="h-9 rounded-full px-3"
            onClick={() => {
              setEditingPart(part);
              setPartModalOpen(true);
            }}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            className="h-9 rounded-full px-3 text-alert hover:bg-alert/10 hover:text-alert"
            onClick={() => dispatch({ type: 'ARCHIVE_PART', payload: part.id })}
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
        eyebrow="Parts / Inventory"
        title="Inventory control"
        description="Keep fast-moving maintenance parts stocked, visible, and tied to usage history."
        actions={
          <>
            <Button
              variant="secondary"
              icon={<Download className="h-4 w-4" />}
              onClick={() =>
                downloadCsv(
                  'inventory-summary.csv',
                  filteredParts.map((part) => ({
                    Part: part.name,
                    SKU: part.sku,
                    Category: part.category,
                    Stock: part.stockLevel,
                    Reorder: part.reorderLevel,
                    'Unit Cost': part.unitCost,
                    Supplier: part.supplier,
                  })),
                )
              }
            >
              Export CSV
            </Button>
            <Button
              icon={<Plus className="h-4 w-4" />}
              onClick={() => {
                setEditingPart(undefined);
                setPartModalOpen(true);
              }}
            >
              Add part
            </Button>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Active parts</p>
          <p className="mt-3 font-display text-3xl font-semibold text-text">{summary.activeParts}</p>
          <p className="mt-1 text-sm text-muted">SKUs currently in rotation.</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Low stock</p>
          <p className="mt-3 font-display text-3xl font-semibold text-text">{summary.lowStockParts}</p>
          <p className="mt-1 text-sm text-muted">At or below reorder threshold.</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Inventory value</p>
          <p className="mt-3 font-display text-3xl font-semibold text-text">{formatCurrency(summary.inventoryValue)}</p>
          <p className="mt-1 text-sm text-muted">Based on current stock and unit cost.</p>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_360px]">
        <div className="space-y-4">
          <Card className="p-4">
            <label className="flex items-center gap-3 rounded-2xl border border-border bg-surfaceAlt/70 px-4 py-3">
              <Search className="h-4 w-4 text-muted" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by part, SKU, category, or supplier..."
                className="w-full bg-transparent text-sm text-text outline-none placeholder:text-muted"
              />
            </label>
          </Card>
          <DataTable
            data={filteredParts}
            columns={columns}
            keyExtractor={(part) => part.id}
            emptyTitle="No parts found"
            emptyDescription="Create a part record to start tracking stocked maintenance items."
          />
        </div>

        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex items-center gap-3">
              <Package className="h-5 w-5 text-warning" />
              <div>
                <h2 className="font-display text-xl font-semibold text-text">Low-stock watch</h2>
                <p className="mt-1 text-sm text-muted">Parts that should be reordered soon.</p>
              </div>
            </div>
            <div className="mt-5 space-y-3">
              {lowStockParts.map((part) => (
                <div key={part.id} className="rounded-2xl border border-border/70 bg-surfaceAlt/60 p-4">
                  <p className="font-medium text-text">{part.name}</p>
                  <p className="mt-1 text-sm text-muted">
                    Stock {part.stockLevel} • reorder at {part.reorderLevel}
                  </p>
                </div>
              ))}
              {!lowStockParts.length ? (
                <div className="rounded-2xl border border-border/70 bg-surfaceAlt/60 p-4 text-sm text-muted">
                  No low-stock items are flagged.
                </div>
              ) : null}
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="font-display text-xl font-semibold text-text">Recent inventory activity</h2>
            <div className="mt-5 space-y-3">
              {recentTransactions.map((transaction: InventoryTransaction) => {
                const part = parts.find((entry) => entry.id === transaction.partId);
                return (
                  <div key={transaction.id} className="rounded-2xl border border-border/70 bg-surfaceAlt/60 p-4">
                    <p className="font-medium text-text">{part?.name ?? 'Archived part'}</p>
                    <p className="mt-1 text-sm text-muted">
                      {transaction.type} • qty {transaction.quantity} • {formatDate(transaction.date)}
                    </p>
                    <p className="mt-1 text-xs text-muted">{transaction.reference}</p>
                  </div>
                );
              })}
              {!recentTransactions.length ? (
                <div className="rounded-2xl border border-border/70 bg-surfaceAlt/60 p-4 text-sm text-muted">
                  No inventory transactions logged yet.
                </div>
              ) : null}
            </div>
          </Card>
        </div>
      </div>

      <PartFormModal
        isOpen={partModalOpen}
        part={editingPart}
        onClose={() => {
          setPartModalOpen(false);
          setEditingPart(undefined);
        }}
        onSubmit={(part) => {
          dispatch({ type: 'UPSERT_PART', payload: part });
          setPartModalOpen(false);
          setEditingPart(undefined);
        }}
      />

      <InventoryTransactionModal
        isOpen={transactionModalOpen}
        part={transactionPart}
        parts={state.parts}
        onClose={() => {
          setTransactionModalOpen(false);
          setTransactionPart(undefined);
        }}
        onSubmit={(transaction) => {
          dispatch({ type: 'RECORD_INVENTORY_TRANSACTION', payload: transaction });
          setTransactionModalOpen(false);
          setTransactionPart(undefined);
        }}
      />
    </div>
  );
}
