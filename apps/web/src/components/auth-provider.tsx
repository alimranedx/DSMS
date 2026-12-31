'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { AuthMeResponse } from '@ais/shared';
import { apiFetch } from '@/lib/api';

interface AuthContextValue {
  me: AuthMeResponse | null;
  loading: boolean;
  refreshMe: () => Promise<AuthMeResponse | null>;
  logout: () => Promise<void>;
  switchRole: (roleCode: string) => Promise<AuthMeResponse | null>;
  hasPermission: (code: string) => boolean;
}

const AuthContext = createContext<AuthContextValue>({
  me: null,
  loading: true,
  refreshMe: async () => null,
  logout: async () => {},
  switchRole: async () => null,
  hasPermission: () => false,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [me, setMe] = useState<AuthMeResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshMe = useCallback(async () => {
    try {
      const data = await apiFetch<AuthMeResponse>('/auth/me');
      setMe(data);
      return data;
    } catch {
      // Try one silent refresh
      try {
        const refreshed = await apiFetch<{ me: AuthMeResponse }>('/auth/refresh', {
          method: 'POST',
        });
        setMe(refreshed.me);
        return refreshed.me;
      } catch {
        setMe(null);
        return null;
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  const logout = useCallback(async () => {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    setMe(null);
  }, []);

  const switchRole = useCallback(async (roleCode: string) => {
    const res = await apiFetch<{ me: AuthMeResponse }>('/auth/switch-role', {
      method: 'POST',
      body: JSON.stringify({ roleCode }),
    });
    setMe(res.me);
    return res.me;
  }, []);

  const hasPermission = useCallback(
    (code: string) => {
      if (!me) return false;
      if (me.activeRole.code === 'SUPER_ADMIN') return true;
      return me.effectivePermissions.includes(code);
    },
    [me],
  );

  return (
    <AuthContext.Provider value={{ me, loading, refreshMe, logout, switchRole, hasPermission }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
