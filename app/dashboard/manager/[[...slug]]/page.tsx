'use client';
import { ProtectedRoute } from '../../../../src/Guard.tsx';
import { ManagerDashboard } from '../../../../src/pages/ManagerDashboard.tsx';
export default function Page() {
  return <ProtectedRoute role="manager"><ManagerDashboard /></ProtectedRoute>;
}
