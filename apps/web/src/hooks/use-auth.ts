'use client';

import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { authService } from '@/services';
import type { Role } from '@desta/shared-types';

/** Convenience hook wrapping auth state + actions. */
export function useAuth() {
  const router = useRouter();
  const { user, accessToken, setAuth, clear } = useAuthStore();

  async function login(email: string, password: string) {
    const res = await authService.login({ email, password });
    setAuth(res);
    return res.user;
  }

  async function register(body: { name: string; email: string; password: string; role?: Role; phone?: string }) {
    const res = await authService.register(body);
    setAuth(res);
    return res.user;
  }

  async function logout() {
    try {
      await authService.logout();
    } finally {
      clear();
      router.push('/login');
    }
  }

  return { user, isAuthenticated: !!accessToken, login, register, logout };
}
