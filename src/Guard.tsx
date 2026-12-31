'use client';
import type { ReactNode } from 'react';
import { useAuth } from './context/AuthContext.tsx';
import { LoadingScreen } from './components/ui/Primitives.tsx';
import { LoginPage } from './views/AuthPages.tsx';
import { UnauthorizedPage } from './views/AboutContactPages.tsx';
import type { UserRole } from '../shared/types.ts';

export function ProtectedRoute({ role, children }: { role: UserRole; children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return <LoadingScreen label="Verifying your session..." />;
  }
  if (!user) {
    return <LoginPage />;
  }
  if (user.role !== role) {
    return <UnauthorizedPage />;
  }
  return <>{children}</>;
}

