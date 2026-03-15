import {
  AlertTriangle,
  ClipboardList,
  Fuel,
  Package,
  Truck,
  Users,
  Wrench,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatCard } from '@/components/ui/StatCard';
import { useAppState } from '@/hooks/useAppState';
import { formatCompactCurrency, formatCurrency, formatDate } from '@/utils/formatters';
import {
  getContractAlerts,
  getDashboardMetrics,
  getDriverExpiryWarnings,
  getFuelTrendData,
  getLowStockParts,
  getMaintenanceTrendData,
  getTruckUtilizationData,
} from '@/utils/selectors';

export function Dashboard() {
  const { state } = useAppState();
  const metrics = getDashboardMetrics(state);
  const utilizationData = getTruckUtilizationData(state.trucks);
  const fuelTrendData = getFuelTrendData(state);
  const maintenanceTrendData = getMaintenanceTrendData(state);
  const documentWarnings = getDriverExpiryWarnings(state.drivers);
  const lowStockParts = getLowStockParts(state.parts);
  const overdueContracts = getContractAlerts(state);
  const repairTrucks = state.trucks.filter((truck) => !truck.archived && truck.status === 'in-repair');

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Fleet overview"
        title="Operations snapshot"
        description="A compact command view for fleet availability, active freight, compliance risk, fuel spend, and maintenance pressure."
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Total trucks"
          value={String(metrics.totalTrucks)}
          hint="All active and reserve units"
          icon={<Truck className="h-5 w-5" />}
        />
        <StatCard
          label="Active contracts"
          value={String(metrics.activeContracts)}
          hint="Pending, loaded, and in transit"
          icon={<ClipboardList className="h-5 w-5" />}
        />
        <StatCard
          label="Total drivers"
          value={String(metrics.totalDrivers)}
          hint="Rostered personnel"
          icon={<Users className="h-5 w-5" />}
        />
        <StatCard
          label="Fuel this month"
          value={formatCurrency(metrics.fuelSpentThisMonth)}
          hint="Month-to-date fuel outlay"
          icon={<Fuel className="h-5 w-5" />}
        />
        <StatCard
          label="Maintenance alerts"
          value={String(metrics.maintenanceAlerts)}
          hint="Repair units and low-stock parts"
          icon={<Wrench className="h-5 w-5" />}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.1fr_1.4fr_1.4fr]">
        <Card className="p-5">
          <div className="mb-5">
            <h2 className="font-display text-xl font-semibold text-text">Truck utilization</h2>
            <p className="mt-1 text-sm text-muted">Status mix across the current fleet.</p>
          </div>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={utilizationData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={62}
                  outerRadius={92}
                  paddingAngle={4}
                >
                  {utilizationData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <div className="mb-5">
            <h2 className="font-display text-xl font-semibold text-text">Fuel consumption trend</h2>
            <p className="mt-1 text-sm text-muted">Fuel spending over the last six months.</p>
          </div>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={fuelTrendData}>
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
            <h2 className="font-display text-xl font-semibold text-text">Maintenance cost</h2>
            <p className="mt-1 text-sm text-muted">Repairs, tires, and oil spend over the last six months.</p>
          </div>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={maintenanceTrendData}>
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

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-semibold text-text">Compliance warnings</h2>
              <p className="mt-1 text-sm text-muted">Expiring driver documents in the next 30 days.</p>
            </div>
            <AlertTriangle className="h-5 w-5 text-warning" />
          </div>
          <div className="space-y-3">
            {documentWarnings.slice(0, 4).map(({ driver, licenseDays, medicalDays }) => (
              <div key={driver.id} className="rounded-2xl border border-border/70 bg-surfaceAlt/70 p-4">
                <p className="font-medium text-text">{driver.name}</p>
                <p className="mt-1 text-sm text-muted">
                  License in {licenseDays} days • Medical in {medicalDays} days
                </p>
              </div>
            ))}
            {!documentWarnings.length ? <p className="text-sm text-muted">No immediate compliance deadlines.</p> : null}
          </div>
        </Card>

        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-semibold text-text">Fleet alerts</h2>
              <p className="mt-1 text-sm text-muted">Units currently blocked by repair or inspection work.</p>
            </div>
            <Truck className="h-5 w-5 text-alert" />
          </div>
          <div className="space-y-3">
            {repairTrucks.map((truck) => (
              <div key={truck.id} className="rounded-2xl border border-border/70 bg-surfaceAlt/70 p-4">
                <p className="font-medium text-text">
                  {truck.plate} · {truck.make} {truck.model}
                </p>
                <p className="mt-1 text-sm text-muted">{truck.notes}</p>
              </div>
            ))}
            {!repairTrucks.length ? <p className="text-sm text-muted">No trucks are in the shop right now.</p> : null}
          </div>
        </Card>

        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-semibold text-text">Inventory & cash alerts</h2>
              <p className="mt-1 text-sm text-muted">Low-stock parts and overdue customer payments.</p>
            </div>
            <Package className="h-5 w-5 text-accent" />
          </div>
          <div className="space-y-3">
            {lowStockParts.slice(0, 2).map((part) => (
              <div key={part.id} className="rounded-2xl border border-border/70 bg-surfaceAlt/70 p-4">
                <p className="font-medium text-text">{part.name}</p>
                <p className="mt-1 text-sm text-muted">
                  Stock {part.stockLevel} / reorder at {part.reorderLevel}
                </p>
              </div>
            ))}
            {overdueContracts.slice(0, 2).map((contract) => (
              <div key={contract.id} className="rounded-2xl border border-border/70 bg-surfaceAlt/70 p-4">
                <p className="font-medium text-text">{contract.loadNumber}</p>
                <p className="mt-1 text-sm text-muted">
                  {contract.customer} • delivered {formatDate(contract.deliveryDate)}
                </p>
              </div>
            ))}
            {!lowStockParts.length && !overdueContracts.length ? (
              <p className="text-sm text-muted">No inventory or receivable alerts right now.</p>
            ) : null}
          </div>
          <div className="mt-5 flex gap-3">
            <Link className="text-sm font-medium text-accent" to="/drivers">
              Review drivers
            </Link>
            <Link className="text-sm font-medium text-accent" to="/inventory">
              Review inventory
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
