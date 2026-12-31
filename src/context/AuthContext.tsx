import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { User } from '../../shared/types.ts';
import { authClient } from '../lib/auth-client.tsx';
import { apiRequest } from '../lib/api.ts';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  adminSetupRequired: boolean;
  geminiConfigured: boolean;
  wishlistIds: string[];
  refreshAuth: () => Promise<void>;
  setUser: (user: User | null) => void;
  logout: () => Promise<void>;
  toggleWishlist: (packageId: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  adminSetupRequired: false,
  geminiConfigured: false,
  wishlistIds: [],
  refreshAuth: async () => {},
  setUser: () => {},
  logout: async () => {},
  toggleWishlist: async () => false,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [adminSetupRequired, setAdminSetupRequired] = useState(false);
  const [geminiConfigured, setGeminiConfigured] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);

  const loadWishlist = useCallback(async (activeUser: User | null) => {
    if (!activeUser) {
      setWishlistIds([]);
      return;
    }
    try {
      const res = await apiRequest<{ ids: string[] }>('/api/wishlist');
      setWishlistIds(res.ids);
    } catch {
      setWishlistIds([]);
    }
  }, []);

  const refreshAuth = useCallback(async () => {
    try {
      const [statusRes, meRes] = await Promise.all([
        apiRequest<{ adminSetupRequired: boolean; geminiConfigured: boolean }>('/api/auth/status'),
        apiRequest<{ user: User | null }>('/api/auth/me'),
      ]);
      setGeminiConfigured(statusRes.geminiConfigured);
      setUser(meRes.user);
      await loadWishlist(meRes.user);
    } catch {
      setUser(null);
      setWishlistIds([]);
    } finally {
      setLoading(false);
    }
  }, [loadWishlist]);

  useEffect(() => {
    void refreshAuth();
  }, [refreshAuth]);

  useEffect(() => {
    void loadWishlist(user);
  }, [user, loadWishlist]);

  const logout = useCallback(async () => {
    await authClient.signOut();
    setUser(null);
    setWishlistIds([]);
  }, []);

  const toggleWishlist = useCallback(async (packageId: string) => {
    const res = await apiRequest<{ saved: boolean; ids: string[] }>(`/api/wishlist/${packageId}`, {
      method: 'POST',
    });
    setWishlistIds(res.ids);
    return res.saved;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        adminSetupRequired,
        geminiConfigured,
        wishlistIds,
        refreshAuth,
        setUser,
        logout,
        toggleWishlist,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

export function getDashboardPathForRole(role: User['role']): string {
  if (role === 'admin') return '/dashboard/admin';
  if (role === 'manager') return '/dashboard/manager';
  return '/dashboard/customer';
}
