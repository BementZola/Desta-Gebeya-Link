'use client';

import { ShoppingCart } from 'lucide-react';
import type { Product } from '@desta/shared-types';
import { formatBirr } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export function ProductCard({
  product,
  onAdd,
}: {
  product: Product;
  onAdd?: (product: Product) => void;
}) {
  const outOfStock = product.stock <= 0;
  return (
    <Card className="overflow-hidden">
      <img
        src={product.imageUrl || 'https://picsum.photos/seed/desta/400/300'}
        alt={product.name}
        className="h-40 w-full object-cover"
      />
      <CardContent className="pt-3">
        {product.category && (
          <span className="text-xs font-medium text-brand">{product.category.name}</span>
        )}
        <h3 className="mt-1 line-clamp-2 font-semibold">{product.name}</h3>
        <p className="mt-1 text-lg font-bold">{formatBirr(product.price)}</p>
        <p className={`text-xs ${outOfStock ? 'text-red-600' : 'text-slate-500'}`}>
          {outOfStock ? 'Out of stock' : `${product.stock} in stock`}
        </p>
        {onAdd && (
          <Button
            className="mt-3 w-full"
            size="sm"
            disabled={outOfStock}
            onClick={() => onAdd(product)}
          >
            <ShoppingCart size={16} /> Add to cart
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
