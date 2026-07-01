'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AxiosError } from 'axios';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, ShieldCheck, XCircle } from 'lucide-react';
import { orderService, paymentService } from '@/services';
import { AppShell } from '@/components/app-shell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatBirr } from '@/lib/utils';

export default function PayPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const router = useRouter();
  const [phone, setPhone] = useState('0911223344');
  const [pin, setPin] = useState('');
  const [state, setState] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState<string | null>(null);
  const [txn, setTxn] = useState<string | null>(null);

  const { data: order } = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => orderService.get(orderId),
  });

  async function pay() {
    setState('processing');
    setMessage(null);
    try {
      const res = await paymentService.pay({ orderId, phone, pin });
      setTxn(res.payment.transactionId);
      setState('success');
      setMessage(res.message);
    } catch (e) {
      const err = e as AxiosError<{ message?: string }>;
      setState('error');
      setMessage(err.response?.data?.message ?? 'Payment failed');
    }
  }

  return (
    <AppShell allow={['SHOPKEEPER']}>
      <div className="mx-auto max-w-md">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="text-brand" /> Telebirr Escrow Payment
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg bg-slate-50 p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Order</span>
                <span className="font-mono">{orderId.slice(0, 8)}</span>
              </div>
              <div className="mt-1 flex justify-between text-lg font-bold">
                <span>Amount</span>
                <span>{order ? formatBirr(order.total) : '—'}</span>
              </div>
            </div>

            {state === 'success' ? (
              <div className="rounded-lg bg-green-50 p-4 text-center">
                <CheckCircle2 className="mx-auto text-green-600" size={40} />
                <p className="mt-2 font-semibold text-green-800">Payment held in escrow</p>
                <p className="text-sm text-slate-600">{message}</p>
                <p className="mt-1 font-mono text-xs text-slate-500">Txn: {txn}</p>
                <Button className="mt-4 w-full" onClick={() => router.push(`/orders/${orderId}`)}>
                  Track order
                </Button>
              </div>
            ) : (
              <>
                <div>
                  <Label htmlFor="phone">Telebirr phone number</Label>
                  <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="pin">PIN</Label>
                  <Input
                    id="pin"
                    type="password"
                    value={pin}
                    maxLength={6}
                    placeholder="Enter 4-6 digit PIN"
                    onChange={(e) => setPin(e.target.value)}
                  />
                  <p className="mt-1 text-xs text-slate-400">Mock: any PIN works except 0000 (fails).</p>
                </div>
                {state === 'error' && (
                  <p className="flex items-center gap-1 text-sm text-red-600">
                    <XCircle size={16} /> {message}
                  </p>
                )}
                <Button className="w-full" disabled={state === 'processing' || pin.length < 4} onClick={pay}>
                  {state === 'processing' ? 'Processing…' : `Pay ${order ? formatBirr(order.total) : ''}`}
                </Button>
                <p className="text-center text-xs text-slate-400">
                  Funds are held in escrow and released to the supplier only after you confirm
                  delivery with an OTP.
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
