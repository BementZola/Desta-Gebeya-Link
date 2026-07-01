'use client';

import { useQuery } from '@tanstack/react-query';
import { Users, Package, ShoppingBag, Wallet } from 'lucide-react';
import { adminService } from '@/services';
import { AppShell } from '@/components/app-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatBirr } from '@/lib/utils';

interface Overview {
  users: { total: number; suppliers: number; shopkeepers: number; agents: number };
  products: number;
  orders: number;
  revenue: { released: number; inEscrow: number };
}
interface StatusRow {
  status: string;
  count: number;
  total?: number;
  amount?: number;
}
interface SupplierRow {
  supplierId: string;
  name: string;
  orders: number;
  revenue: number;
}

export default function AdminPage() {
  const { data: overview } = useQuery<Overview>({ queryKey: ['admin-overview'], queryFn: () => adminService.overview() });
  const { data: orders } = useQuery<StatusRow[]>({ queryKey: ['admin-orders'], queryFn: () => adminService.orders() });
  const { data: payments } = useQuery<StatusRow[]>({ queryKey: ['admin-payments'], queryFn: () => adminService.payments() });
  const { data: deliveries } = useQuery<StatusRow[]>({ queryKey: ['admin-deliveries'], queryFn: () => adminService.deliveries() });
  const { data: suppliers } = useQuery<SupplierRow[]>({ queryKey: ['admin-suppliers'], queryFn: () => adminService.suppliers() });

  return (
    <AppShell allow={['ADMIN']}>
      <h1 className="mb-4 text-2xl font-bold">Admin analytics</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={Users} label="Users" value={overview?.users.total ?? 0} sub={`${overview?.users.suppliers ?? 0} suppliers · ${overview?.users.agents ?? 0} agents`} />
        <Stat icon={Package} label="Products" value={overview?.products ?? 0} />
        <Stat icon={ShoppingBag} label="Orders" value={overview?.orders ?? 0} />
        <Stat icon={Wallet} label="Released revenue" value={formatBirr(overview?.revenue.released ?? 0)} sub={`${formatBirr(overview?.revenue.inEscrow ?? 0)} in escrow`} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <AnalyticsCard title="Orders by status" rows={orders} valueKey="total" money />
        <AnalyticsCard title="Payments by status" rows={payments} valueKey="amount" money />
        <AnalyticsCard title="Deliveries by status" rows={deliveries} />
        <Card>
          <CardHeader>
            <CardTitle>Top suppliers</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {suppliers && suppliers.length > 0 ? (
              suppliers.map((s) => (
                <div key={s.supplierId} className="flex justify-between text-sm">
                  <span>{s.name}</span>
                  <span className="text-slate-500">
                    {s.orders} orders · {formatBirr(s.revenue)}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">No data yet.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  sub,
}: {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  label: string;
  value: number | string;
  sub?: string;
}) {
  return (
    <Card>
      <CardContent className="py-5">
        <Icon className="mb-2 text-brand" size={22} />
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-sm text-slate-500">{label}</p>
        {sub && <p className="mt-1 text-xs text-slate-400">{sub}</p>}
      </CardContent>
    </Card>
  );
}

function AnalyticsCard({
  title,
  rows,
  valueKey,
  money,
}: {
  title: string;
  rows?: StatusRow[];
  valueKey?: 'total' | 'amount';
  money?: boolean;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {rows && rows.length > 0 ? (
          rows.map((r) => {
            const v = valueKey ? r[valueKey] : undefined;
            return (
              <div key={r.status} className="flex items-center justify-between text-sm">
                <Badge>{r.status}</Badge>
                <span className="text-slate-600">
                  {r.count}
                  {v != null && ` · ${money ? formatBirr(v) : v}`}
                </span>
              </div>
            );
          })
        ) : (
          <p className="text-sm text-slate-500">No data yet.</p>
        )}
      </CardContent>
    </Card>
  );
}
