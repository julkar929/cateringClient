'use client';
import { ProtectedRoute } from '../../../../src/Guard.tsx';
import { CustomerDashboard } from '../../../../src/pages/CustomerDashboard.tsx';
export default function Page() {
  return <ProtectedRoute role="customer"><CustomerDashboard /></ProtectedRoute>;
}
