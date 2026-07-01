'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogOut, Store } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const LINKS_BY_ROLE: Record<string, { href: string; label: string }[]> = {
  SHOPKEEPER: [
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/products', label: 'Products' },
    { href: '/cart', label: 'Cart' },
    { href: '/orders', label: 'Orders' },
  ],
  SUPPLIER: [
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/supplier/products', label: 'My Products' },
    { href: '/orders', label: 'Orders' },
  ],
  AGENT: [
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/delivery', label: 'Deliveries' },
  ],
  ADMIN: [
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/admin', label: 'Admin' },
    { href: '/orders', label: 'Orders' },
  ],
};

export function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  if (!user) return null;

  const links = LINKS_BY_ROLE[user.role] ?? [];

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link href="/dashboard" className="flex items-center gap-2 font-bold text-brand">
          <Store size={20} /> DESTA B2B
        </Link>
        <nav className="hidden gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                'rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100',
                pathname === l.href && 'bg-brand/10 text-brand',
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-slate-500 sm:inline">
            {user.name} · {user.role}
          </span>
          <Button variant="ghost" size="sm" onClick={logout}>
            <LogOut size={16} /> Logout
          </Button>
        </div>
      </div>
    </header>
  );
}
