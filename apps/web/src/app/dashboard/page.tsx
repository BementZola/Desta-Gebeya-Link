'use client';

import Link from 'next/link';
import { useAuthStore } from '@/store/auth-store';
import { AppShell } from '@/components/app-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const QUICK_LINKS: Record<string, { href: string; title: string; desc: string }[]> = {
  SHOPKEEPER: [
    { href: '/products', title: 'Browse products', desc: 'Order wholesale stock from suppliers.' },
    { href: '/cart', title: 'Your cart', desc: 'Review items and checkout.' },
    { href: '/orders', title: 'Your orders', desc: 'Track payments and deliveries.' },
  ],
  SUPPLIER: [
    { href: '/supplier/products', title: 'Manage products', desc: 'Add, edit and price your catalog.' },
    { href: '/orders', title: 'Incoming orders', desc: 'Fulfil and assign deliveries.' },
  ],
  AGENT: [
    { href: '/delivery', title: 'My deliveries', desc: 'Track routes and confirm handover.' },
  ],
  ADMIN: [
    { href: '/admin', title: 'Analytics', desc: 'Platform KPIs and revenue.' },
    { href: '/orders', title: 'All orders', desc: 'Monitor the marketplace.' },
  ],
};

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const links = user ? QUICK_LINKS[user.role] ?? [] : [];

  return (
    <AppShell>
      <h1 className="text-2xl font-bold">Welcome back, {user?.name}</h1>
      <p className="mt-1 text-slate-600">
        Signed in as <span className="font-medium">{user?.role}</span>
        {user && !user.emailVerified && (
          <span className="ml-2 rounded bg-yellow-100 px-2 py-0.5 text-xs text-yellow-800">
            Email not verified
          </span>
        )}
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {links.map((l) => (
          <Link key={l.href} href={l.href}>
            <Card className="h-full transition hover:shadow-md">
              <CardHeader>
                <CardTitle>{l.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-600">{l.desc}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </AppShell>
  );
}
