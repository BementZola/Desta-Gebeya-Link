'use client';

import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productService } from '@/services';
import { useAuthStore } from '@/store/auth-store';
import { AppShell } from '@/components/app-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatBirr } from '@/lib/utils';

const schema = z.object({
  name: z.string().min(2, 'Name too short'),
  price: z.coerce.number().min(0, 'Invalid price'),
  stock: z.coerce.number().int().min(0, 'Invalid stock'),
  imageUrl: z.string().url('Enter a valid URL').optional().or(z.literal('')),
  categoryId: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

export default function SupplierProductsPage() {
  const qc = useQueryClient();
  const supplierId = useAuthStore((s) => s.user?.id);
  const [feedback, setFeedback] = useState<string | null>(null);

  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: () => productService.categories() });
  const { data: products } = useQuery({
    queryKey: ['my-products', supplierId],
    queryFn: () => productService.list({ supplierId }),
    enabled: !!supplierId,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const create = useMutation({
    mutationFn: (values: FormValues) =>
      productService.create({
        name: values.name,
        price: values.price,
        stock: values.stock,
        imageUrl: values.imageUrl || undefined,
        categoryId: values.categoryId || undefined,
      }),
    onSuccess: () => {
      setFeedback('Product added');
      reset();
      qc.invalidateQueries({ queryKey: ['my-products', supplierId] });
      setTimeout(() => setFeedback(null), 2000);
    },
  });

  const remove = useMutation({
    mutationFn: (id: string) => productService.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['my-products', supplierId] }),
  });

  return (
    <AppShell allow={['SUPPLIER', 'ADMIN']}>
      <h1 className="mb-4 text-2xl font-bold">My products</h1>
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Add product</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit((v) => create.mutate(v))} className="space-y-3">
              <div>
                <Label htmlFor="name">Name</Label>
                <Input id="name" {...register('name')} />
                {errors.name && <p className="text-sm text-red-600">{errors.name.message}</p>}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="price">Price (ETB)</Label>
                  <Input id="price" type="number" step="0.01" {...register('price')} />
                </div>
                <div>
                  <Label htmlFor="stock">Stock</Label>
                  <Input id="stock" type="number" {...register('stock')} />
                </div>
              </div>
              <div>
                <Label htmlFor="categoryId">Category</Label>
                <select
                  id="categoryId"
                  className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm"
                  {...register('categoryId')}
                >
                  <option value="">— none —</option>
                  {categories?.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="imageUrl">Image URL</Label>
                <Input id="imageUrl" placeholder="https://…" {...register('imageUrl')} />
                {errors.imageUrl && <p className="text-sm text-red-600">{errors.imageUrl.message}</p>}
              </div>
              {feedback && <p className="text-sm text-green-600">{feedback}</p>}
              <Button type="submit" className="w-full" disabled={isSubmitting || create.isPending}>
                {create.isPending ? 'Saving…' : 'Add product'}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-3 lg:col-span-2">
          {products && products.length > 0 ? (
            products.map((p) => (
              <Card key={p.id}>
                <CardContent className="flex items-center gap-4 py-4">
                  <img
                    src={p.imageUrl || 'https://picsum.photos/seed/desta/80'}
                    alt={p.name}
                    className="h-14 w-14 rounded object-cover"
                  />
                  <div className="flex-1">
                    <p className="font-medium">{p.name}</p>
                    <p className="text-sm text-slate-500">
                      {formatBirr(p.price)} · {p.stock} in stock
                    </p>
                  </div>
                  <Button size="icon" variant="ghost" onClick={() => remove.mutate(p.id)}>
                    <Trash2 size={16} className="text-red-500" />
                  </Button>
                </CardContent>
              </Card>
            ))
          ) : (
            <p className="text-slate-500">No products yet. Add your first one.</p>
          )}
        </div>
      </div>
    </AppShell>
  );
}
