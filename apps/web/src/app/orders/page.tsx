'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { orderService } from '@/services';
import { AppShell } from '@/components/app-shell';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatBirr } from '@/lib/utils';

export default function OrdersPage() {
  const { data: orders, isLoading } = useQuery({ queryKey: ['orders'], queryFn: () => orderService.list() });

  return (
    <AppShell allow={['SHOPKEEPER', 'SUPPLIER', 'ADMIN']}>
      <h1 className="mb-4 text-2xl font-bold">Orders</h1>
      {isLoading ? (
        <p className="text-slate-500">Loading…</p>
      ) : !orders || orders.length === 0 ? (
        <p className="text-slate-500">No orders yet.</p>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <Link key={o.id} href={`/orders/${o.id}`}>
              <Card className="transition hover:shadow-md">
                <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div>
                    <p className="font-mono text-sm text-slate-500">#{o.id.slice(0, 8)}</p>
                    <p className="font-medium">{o.items.length} item(s)</p>
                  </div>
                  <div className="flex items-center gap-3">
                    {o.payment && <Badge>{o.payment.status}</Badge>}
                    <Badge>{o.status}</Badge>
                    <span className="font-semibold">{formatBirr(o.total)}</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </AppShell>
  );
}
