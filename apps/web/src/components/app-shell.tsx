'use client';

import { Navbar } from '@/components/navbar';
import { ProtectedRoute } from '@/components/protected-route';
import type { Role } from '@desta/shared-types';

/** Authenticated page wrapper: guard + navbar + centered content. */
export function AppShell({
  allow,
  children,
}: {
  allow?: Role[];
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute allow={allow}>
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
      </div>
    </ProtectedRoute>
  );
}
