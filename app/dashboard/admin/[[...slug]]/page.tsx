'use client';
import { ProtectedRoute } from '../../../../src/Guard.tsx';
import { AdminDashboard } from '../../../../src/pages/AdminDashboard.tsx';
export default function Page() {
  return <ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>;
}
