'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Product } from '@desta/shared-types';
import { productService, cartService } from '@/services';
import { AppShell } from '@/components/app-shell';
import { ProductCard } from '@/components/product-card';
import { Input } from '@/components/ui/input';

export default function ProductsPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState<string | undefined>();
  const [toast, setToast] = useState<string | null>(null);

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => productService.categories(),
  });

  const { data: products, isLoading } = useQuery({
    queryKey: ['products', search, categoryId],
    queryFn: () => productService.list({ search: search || undefined, categoryId }),
  });

  const addToCart = useMutation({
    mutationFn: (p: Product) => cartService.add(p.id, 1),
    onSuccess: (_data, p) => {
      setToast(`${p.name} added to cart`);
      qc.invalidateQueries({ queryKey: ['cart'] });
      setTimeout(() => setToast(null), 2000);
    },
  });

  return (
    <AppShell allow={['SHOPKEEPER', 'ADMIN']}>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
          <Input
            className="pl-10"
            placeholder="Search products…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="h-10 rounded-md border border-slate-300 bg-white px-3 text-sm"
          value={categoryId ?? ''}
          onChange={(e) => setCategoryId(e.target.value || undefined)}
        >
          <option value="">All categories</option>
          {categories?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {toast && (
        <div className="mb-4 rounded-md bg-green-100 px-4 py-2 text-sm text-green-800">{toast}</div>
      )}

      {isLoading ? (
        <p className="text-slate-500">Loading products…</p>
      ) : products && products.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} onAdd={(prod) => addToCart.mutate(prod)} />
          ))}
        </div>
      ) : (
        <p className="text-slate-500">No products found.</p>
      )}
    </AppShell>
  );
}
