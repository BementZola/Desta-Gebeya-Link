'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { orderService, deliveryService, userService } from '@/services';
import { useAuthStore } from '@/store/auth-store';
import { AppShell } from '@/components/app-shell';
import { DeliveryMap } from '@/components/delivery-map';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatBirr } from '@/lib/utils';
import { useState } from 'react';

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const qc = useQueryClient();
  const role = useAuthStore((s) => s.user?.role);
  const [agentId, setAgentId] = useState('');

  const { data: order } = useQuery({ queryKey: ['order', id], queryFn: () => orderService.get(id) });

  // Poll delivery every 5s for live tracking.
  const { data: delivery } = useQuery({
    queryKey: ['delivery', id],
    queryFn: () => deliveryService.getByOrder(id),
    refetchInterval: 5000,
  });

  const { data: agents } = useQuery({
    queryKey: ['agents'],
    queryFn: () => userService.agents(),
    enabled: role === 'SUPPLIER' || role === 'ADMIN',
  });

  const assign = useMutation({
    mutationFn: () => deliveryService.assign(id, agentId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['delivery', id] });
      qc.invalidateQueries({ queryKey: ['order', id] });
    },
  });

  if (!order) {
    return (
      <AppShell allow={['SHOPKEEPER', 'SUPPLIER', 'ADMIN', 'AGENT']}>
        <p className="text-slate-500">Loading…</p>
      </AppShell>
    );
  }

  const needsPayment = !order.payment || order.payment.status === 'PENDING' || order.payment.status === 'FAILED';

  return (
    <AppShell allow={['SHOPKEEPER', 'SUPPLIER', 'ADMIN', 'AGENT']}>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Order #{order.id.slice(0, 8)}</h1>
        <Badge>{order.status}</Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Items</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between border-b border-slate-100 py-2 text-sm last:border-0">
                  <span>
                    {item.product?.name ?? 'Product'} × {item.quantity}
                  </span>
                  <span className="font-medium">{formatBirr(Number(item.unitPrice) * item.quantity)}</span>
                </div>
              ))}
              <div className="flex justify-between pt-2 font-bold">
                <span>Total</span>
                <span>{formatBirr(order.total)}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Live delivery tracking</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <DeliveryMap lat={delivery?.latitude} lng={delivery?.longitude} />
              <div className="flex items-center gap-2 text-sm">
                <span className="text-slate-500">Delivery status:</span>
                <Badge>{delivery?.status ?? 'PENDING'}</Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Payment</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {order.payment ? (
                <>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">Status</span>
                    <Badge>{order.payment.status}</Badge>
                  </div>
                  <p className="font-mono text-xs text-slate-500">{order.payment.transactionId}</p>
                </>
              ) : (
                <p className="text-sm text-slate-500">Not paid yet.</p>
              )}
              {role === 'SHOPKEEPER' && needsPayment && (
                <Link href={`/pay/${order.id}`}>
                  <Button className="w-full">Pay now</Button>
                </Link>
              )}
            </CardContent>
          </Card>

          {(role === 'SUPPLIER' || role === 'ADMIN') && (
            <Card>
              <CardHeader>
                <CardTitle>Assign agent</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <select
                  className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm"
                  value={agentId}
                  onChange={(e) => setAgentId(e.target.value)}
                >
                  <option value="">Select an agent…</option>
                  {agents?.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
                <Button className="w-full" disabled={!agentId || assign.isPending} onClick={() => assign.mutate()}>
                  {assign.isPending ? 'Assigning…' : 'Assign delivery'}
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </AppShell>
  );
}
