'use client';

import { useRouter } from 'next/navigation';
import { Trash2, Minus, Plus } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { cartService, orderService } from '@/services';
import { AppShell } from '@/components/app-shell';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { formatBirr } from '@/lib/utils';

export default function CartPage() {
  const qc = useQueryClient();
  const router = useRouter();

  const { data: cart, isLoading } = useQuery({ queryKey: ['cart'], queryFn: () => cartService.get() });

  const refresh = () => qc.invalidateQueries({ queryKey: ['cart'] });

  const updateQty = useMutation({
    mutationFn: ({ productId, quantity }: { productId: string; quantity: number }) =>
      cartService.update(productId, quantity),
    onSuccess: refresh,
  });
  const removeItem = useMutation({
    mutationFn: (productId: string) => cartService.remove(productId),
    onSuccess: refresh,
  });
  const checkout = useMutation({
    mutationFn: () => orderService.checkout(),
    onSuccess: (orders) => {
      refresh();
      // Pay for the first created order right away.
      if (orders[0]) router.push(`/pay/${orders[0].id}`);
      else router.push('/orders');
    },
  });

  const total =
    cart?.items.reduce((sum, i) => sum + Number(i.product.price) * i.quantity, 0) ?? 0;

  return (
    <AppShell allow={['SHOPKEEPER']}>
      <h1 className="mb-4 text-2xl font-bold">Your cart</h1>
      {isLoading ? (
        <p className="text-slate-500">Loading…</p>
      ) : !cart || cart.items.length === 0 ? (
        <p className="text-slate-500">Your cart is empty.</p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-3 lg:col-span-2">
            {cart.items.map((item) => (
              <Card key={item.id}>
                <CardContent className="flex items-center gap-4 py-4">
                  <img
                    src={item.product.imageUrl || 'https://picsum.photos/seed/desta/80'}
                    alt={item.product.name}
                    className="h-16 w-16 rounded object-cover"
                  />
                  <div className="flex-1">
                    <p className="font-medium">{item.product.name}</p>
                    <p className="text-sm text-slate-500">{formatBirr(item.product.price)} each</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={() =>
                        updateQty.mutate({
                          productId: item.productId,
                          quantity: Math.max(1, item.quantity - 1),
                        })
                      }
                    >
                      <Minus size={14} />
                    </Button>
                    <span className="w-8 text-center">{item.quantity}</span>
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={() =>
                        updateQty.mutate({ productId: item.productId, quantity: item.quantity + 1 })
                      }
                    >
                      <Plus size={14} />
                    </Button>
                  </div>
                  <p className="w-24 text-right font-semibold">
                    {formatBirr(Number(item.product.price) * item.quantity)}
                  </p>
                  <Button size="icon" variant="ghost" onClick={() => removeItem.mutate(item.productId)}>
                    <Trash2 size={16} className="text-red-500" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="h-fit">
            <CardContent className="space-y-4 py-5">
              <div className="flex justify-between text-lg font-semibold">
                <span>Total</span>
                <span>{formatBirr(total)}</span>
              </div>
              <p className="text-xs text-slate-500">
                Orders are grouped per supplier. You&apos;ll pay via Telebirr (mock) escrow next.
              </p>
              <Button
                className="w-full"
                disabled={checkout.isPending}
                onClick={() => checkout.mutate()}
              >
                {checkout.isPending ? 'Placing order…' : 'Checkout'}
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </AppShell>
  );
}
