'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import type { Role } from '@desta/shared-types';

/**
 * Client-side route guard. Redirects unauthenticated users to /login and
 * blocks users whose role isn't in `allow`.
 */
export function ProtectedRoute({
  allow,
  children,
}: {
  allow?: Role[];
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { user, accessToken } = useAuthStore();

  useEffect(() => {
    if (!accessToken) {
      router.replace('/login');
    } else if (allow && user && !allow.includes(user.role)) {
      router.replace('/dashboard');
    }
  }, [accessToken, user, allow, router]);

  if (!accessToken) return null;
  if (allow && user && !allow.includes(user.role)) return null;
  return <>{children}</>;
}
