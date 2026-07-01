'use client';

import { useEffect, useRef, useState } from 'react';
import { MapPin, Navigation, ShieldCheck } from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { Delivery, Order } from '@desta/shared-types';
import { deliveryService } from '@/services';
import { AppShell } from '@/components/app-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { formatBirr } from '@/lib/utils';

type DeliveryWithOrder = Delivery & { order: Order & { shopkeeper?: { name: string } } };

export default function DeliveryPage() {
  const { data: deliveries, isLoading } = useQuery({
    queryKey: ['my-deliveries'],
    queryFn: () => deliveryService.mine() as Promise<DeliveryWithOrder[]>,
    refetchInterval: 10000,
  });

  return (
    <AppShell allow={['AGENT']}>
      <h1 className="mb-4 text-2xl font-bold">My deliveries</h1>
      {isLoading ? (
        <p className="text-slate-500">Loading…</p>
      ) : !deliveries || deliveries.length === 0 ? (
        <p className="text-slate-500">No deliveries assigned yet.</p>
      ) : (
        <div className="space-y-4">
          {deliveries.map((d) => (
            <DeliveryCard key={d.id} delivery={d} />
          ))}
        </div>
      )}
    </AppShell>
  );
}

function DeliveryCard({ delivery }: { delivery: DeliveryWithOrder }) {
  const qc = useQueryClient();
  const [sharing, setSharing] = useState(false);
  const [code, setCode] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const watchId = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const last = useRef<{ lat: number; lng: number } | null>(null);

  const orderId = delivery.orderId;

  // Start/stop pushing GPS coordinates every 5 seconds.
  useEffect(() => {
    if (!sharing) return;

    if ('geolocation' in navigator) {
      watchId.current = navigator.geolocation.watchPosition(
        (pos) => {
          last.current = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        },
        () => {
          // Fallback: simulate small movement around Addis Ababa if GPS denied.
          last.current = { lat: 9.0108 + Math.random() * 0.01, lng: 38.7613 + Math.random() * 0.01 };
        },
        { enableHighAccuracy: true },
      );
    }

    timer.current = setInterval(() => {
      const coords = last.current ?? { lat: 9.0108 + Math.random() * 0.01, lng: 38.7613 + Math.random() * 0.01 };
      deliveryService.updateLocation(orderId, coords.lat, coords.lng).then(() => {
        qc.invalidateQueries({ queryKey: ['delivery', orderId] });
      });
    }, 5000);

    return () => {
      if (watchId.current != null) navigator.geolocation.clearWatch(watchId.current);
      if (timer.current) clearInterval(timer.current);
    };
  }, [sharing, orderId, qc]);

  async function requestOtp() {
    await deliveryService.requestOtp(orderId);
    setMessage('OTP sent to the shopkeeper’s email (check backend logs in dev).');
  }

  async function confirm() {
    setMessage(null);
    try {
      await deliveryService.confirm(orderId, code);
      setMessage('Delivery confirmed! Escrow released to supplier.');
      qc.invalidateQueries({ queryKey: ['my-deliveries'] });
    } catch {
      setMessage('Invalid or expired code.');
    }
  }

  const done = delivery.status === 'DELIVERED';

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-base">
          <span>Order #{orderId.slice(0, 8)}</span>
          <Badge>{delivery.status}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="text-sm text-slate-600">
          <p>Shopkeeper: {delivery.order?.shopkeeper?.name ?? '—'}</p>
          <p>Value: {formatBirr(delivery.order?.total ?? 0)}</p>
        </div>

        {!done && (
          <div className="flex flex-wrap gap-2">
            <Button variant={sharing ? 'destructive' : 'default'} size="sm" onClick={() => setSharing((s) => !s)}>
              <Navigation size={16} /> {sharing ? 'Stop sharing GPS' : 'Share live GPS'}
            </Button>
            <Button variant="outline" size="sm" onClick={requestOtp}>
              <MapPin size={16} /> Send delivery OTP
            </Button>
          </div>
        )}

        {sharing && (
          <p className="text-xs text-green-600">Broadcasting location every 5 seconds…</p>
        )}

        {!done && (
          <div className="flex gap-2">
            <Input placeholder="Enter OTP from shopkeeper" value={code} onChange={(e) => setCode(e.target.value)} />
            <Button size="sm" onClick={confirm} disabled={code.length < 4}>
              <ShieldCheck size={16} /> Confirm
            </Button>
          </div>
        )}

        {message && <p className="text-sm text-slate-600">{message}</p>}
      </CardContent>
    </Card>
  );
}
