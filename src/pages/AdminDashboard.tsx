import { useEffect, useState, useCallback, type FormEvent } from 'react';
import {
  LayoutDashboard,
  Briefcase,
  Users,
  Package,
  Tags,
  CalendarDays,
  CreditCard,
  Plus,
  Loader2,
  X,
  Trash2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { DashboardShell, type SidebarNavItem } from '../components/DashboardShell.tsx';
import { useRouter } from '../lib/router.tsx';
import { apiRequest, formatBDT, formatDate } from '../lib/api.ts';
import { useToast } from '../context/ToastContext.tsx';
import {
  StatusLabel,
  PaymentLabel,
  ConfirmModal,
  EmptyState,
  LoadingScreen,
} from '../components/ui/Primitives.tsx';
import type {
  AdminAnalytics,
  Booking,
  CateringCategory,
  CateringPackage,
  PaymentTransaction,
  User,
} from '../../shared/types.ts';

interface EnrichedUser extends User {
  packageCount?: number;
  bookingCount?: number;
}

const NAV_ITEMS: SidebarNavItem[] = [
  { label: 'Overview', to: '/dashboard/admin', icon: <LayoutDashboard className="h-4 w-4" />, exact: true },
  { label: 'Catering Managers', to: '/dashboard/admin/managers', icon: <Briefcase className="h-4 w-4" /> },
  { label: 'Customers', to: '/dashboard/admin/customers', icon: <Users className="h-4 w-4" /> },
  { label: 'Packages', to: '/dashboard/admin/packages', icon: <Package className="h-4 w-4" /> },
  { label: 'Categories', to: '/dashboard/admin/categories', icon: <Tags className="h-4 w-4" /> },
  { label: 'All Bookings', to: '/dashboard/admin/bookings', icon: <CalendarDays className="h-4 w-4" /> },
  { label: 'Transactions', to: '/dashboard/admin/transactions', icon: <CreditCard className="h-4 w-4" /> },
];

export function AdminDashboard() {
  const { pathname } = useRouter();
  if (pathname === '/dashboard/admin/managers') return <AdminManagersView />;
  if (pathname === '/dashboard/admin/customers') return <AdminCustomersView />;
  if (pathname === '/dashboard/admin/packages') return <AdminPackagesView />;
  if (pathname === '/dashboard/admin/categories') return <AdminCategoriesView />;
  if (pathname === '/dashboard/admin/bookings') return <AdminBookingsView />;
  if (pathname === '/dashboard/admin/transactions') return <AdminTransactionsView />;
  return <AdminOverviewView />;
}

function AdminOverviewView() {
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<AdminAnalytics>('/api/analytics/admin')
      .then((res) => setAnalytics(res))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell
      portalLabel="Platform Administration"
      title="Admin Overview"
      subtitle="Platform-wide statistics aggregated strictly on the Express backend."
      navItems={NAV_ITEMS}
    >
      {loading || !analytics ? (
        <LoadingScreen label="Running platform analytics aggregation..." />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
            {[
              { label: 'Customers', value: analytics.totalCustomers },
              { label: 'Catering Managers', value: analytics.totalManagers },
              { label: 'Catering Packages', value: analytics.totalPackages },
              { label: 'Total Bookings', value: analytics.totalBookings },
              { label: 'Completed Events', value: analytics.completedEvents },
              { label: 'Revenue Received', value: formatBDT(analytics.totalRevenueReceived), mono: true },
            ].map((kpi) => (
              <div key={kpi.label} className="rounded-lg border border-[#E2E6E3] bg-white p-4">
                <p className="text-xs text-[#5F6B66]">{kpi.label}</p>
                <p className={`mt-2 text-lg font-semibold text-[#141917] ${kpi.mono ? 'font-mono-num text-base' : 'tabular-nums'}`}>
                  {kpi.value}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-lg border border-[#E2E6E3] bg-white p-5 lg:col-span-8">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#141917]">Monthly Platform Revenue</h2>
                  <p className="text-xs text-[#5F6B66]">Verified settled transactions (BDT)</p>
                </div>
                {analytics.awaitingPaymentCount > 0 && (
                  <p className="text-xs font-medium text-[#B45309] tabular-nums">
                    {analytics.awaitingPaymentCount} awaiting ({formatBDT(analytics.awaitingPaymentAmount)})
                  </p>
                )}
              </div>
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.monthlyRevenue}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E6E3" />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#5F6B66' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#5F6B66' }} />
                    <Tooltip formatter={(val) => formatBDT(Number(val))} />
                    <Bar dataKey="revenue" fill="#0F5132" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-lg border border-[#E2E6E3] bg-white p-5 lg:col-span-4">
              <h2 className="font-display text-lg font-semibold text-[#141917]">Booking Status Distribution</h2>
              <div className="mt-4 space-y-3">
                {analytics.statusDistribution.map((s) => (
                  <div key={s.status} className="flex items-center justify-between border-b border-[#EEF1EF] pb-2 text-sm">
                    <span className="text-[#434E49]">{s.label}</span>
                    <span className="font-mono-num font-semibold text-[#141917]">{s.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-lg border border-[#E2E6E3] bg-white overflow-hidden">
              <div className="border-b border-[#E2E6E3] px-5 py-4">
                <h2 className="font-display text-lg font-semibold text-[#141917]">Manager Performance</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F6F7F5] text-xs text-[#5F6B66]">
                    <tr>
                      <th className="px-4 py-2.5">Business</th>
                      <th className="px-4 py-2.5 text-right">Packages</th>
                      <th className="px-4 py-2.5 text-right">Bookings</th>
                      <th className="px-4 py-2.5 text-right">Revenue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF1EF]">
                    {analytics.managerPerformance.map((m) => (
                      <tr key={m.managerId}>
                        <td className="px-4 py-3 font-medium text-[#141917]">{m.businessName}</td>
                        <td className="px-4 py-3 text-right font-mono-num">{m.totalPackages}</td>
                        <td className="px-4 py-3 text-right font-mono-num">{m.totalBookings}</td>
                        <td className="px-4 py-3 text-right font-mono-num font-medium">{formatBDT(m.revenueReceived)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-lg border border-[#E2E6E3] bg-white overflow-hidden">
              <div className="border-b border-[#E2E6E3] px-5 py-4">
                <h2 className="font-display text-lg font-semibold text-[#141917]">Most Popular Packages</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F6F7F5] text-xs text-[#5F6B66]">
                    <tr>
                      <th className="px-4 py-2.5">Package</th>
                      <th className="px-4 py-2.5 text-right">Bookings</th>
                      <th className="px-4 py-2.5 text-right">Guests</th>
                      <th className="px-4 py-2.5 text-right">Gross Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF1EF]">
                    {analytics.popularPackages.map((p) => (
                      <tr key={p.packageId}>
                        <td className="px-4 py-3">
                          <p className="font-medium text-[#141917]">{p.packageName}</p>
                          <p className="text-xs text-[#5F6B66]">{p.categoryName}</p>
                        </td>
                        <td className="px-4 py-3 text-right font-mono-num">{p.bookingsCount}</td>
                        <td className="px-4 py-3 text-right font-mono-num">{p.totalGuests}</td>
                        <td className="px-4 py-3 text-right font-mono-num font-medium">{formatBDT(p.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

function AdminManagersView() {
  const [managers, setManagers] = useState<EnrichedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  const load = useCallback(() => {
    setLoading(true);
    apiRequest<{ items: EnrichedUser[] }>('/api/admin/users?role=manager')
      .then((res) => setManagers(res.items))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest('/api/admin/managers', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, businessName, phone }),
      });
      showToast('Catering manager authorized and created.', 'success');
      setCreateOpen(false);
      setName('');
      setEmail('');
      setPassword('');
      setBusinessName('');
      setPhone('');
      load();
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (mgr: EnrichedUser) => {
    try {
      await apiRequest(`/api/admin/users/${mgr.id}/active`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !mgr.isActive }),
      });
      showToast(mgr.isActive ? 'Manager deactivated.' : 'Manager activated.', 'success');
      load();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  return (
    <DashboardShell
      portalLabel="Platform Administration"
      title="Manage Catering Managers"
      subtitle="Authorize verified catering businesses and control account status."
      navItems={NAV_ITEMS}
      headerAction={
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#0F5132] px-4 py-2 text-xs font-medium text-white whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Manager
        </button>
      }
    >
      {loading ? (
        <LoadingScreen />
      ) : (
        <div className="overflow-hidden rounded-lg border border-[#E2E6E3] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E2E6E3] bg-[#F6F7F5] text-xs font-medium text-[#5F6B66]">
                <tr>
                  <th className="px-5 py-3">Business & Manager</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3 text-right">Packages</th>
                  <th className="px-5 py-3 text-right">Bookings</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1EF]">
                {managers.map((m) => (
                  <tr key={m.id}>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-[#141917]">{m.businessName || m.name}</p>
                      <p className="text-xs text-[#5F6B66]">{m.name}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#434E49]">{m.email}</td>
                    <td className="px-5 py-3.5 text-right font-mono-num">{m.packageCount ?? 0}</td>
                    <td className="px-5 py-3.5 text-right font-mono-num">{m.bookingCount ?? 0}</td>
                    <td className="px-5 py-3.5 text-xs font-medium">
                      <span className={m.isActive ? 'text-[#0F5132]' : 'text-[#B91C1C]'}>
                        {m.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => void toggleActive(m)}
                        className="text-xs font-medium text-[#0F5132] hover:underline"
                      >
                        {m.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#141917]/40 p-4">
          <div className="w-full max-w-md rounded-lg border border-[#E2E6E3] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E2E6E3] pb-3">
              <h2 className="font-display text-lg font-semibold text-[#141917]">Authorize Catering Manager</h2>
              <button type="button" onClick={() => setCreateOpen(false)} aria-label="Close modal">
                <X className="h-4.5 w-4.5 text-[#5F6B66]" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="mt-4 space-y-3">
              <input required placeholder="Manager full name" value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-md border border-[#CDD4CF] px-3 py-2 text-sm" />
              <input required placeholder="Business / Kitchen name" value={businessName} onChange={(e) => setBusinessName(e.target.value)} className="w-full rounded-md border border-[#CDD4CF] px-3 py-2 text-sm" />
              <input required type="email" placeholder="Login email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-md border border-[#CDD4CF] px-3 py-2 text-sm" />
              <input required type="password" minLength={8} placeholder="Temporary password (8+ chars)" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-md border border-[#CDD4CF] px-3 py-2 text-sm" />
              <input placeholder="Phone (optional)" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-md border border-[#CDD4CF] px-3 py-2 text-sm" />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setCreateOpen(false)} className="rounded-md border border-[#CDD4CF] px-4 py-2 text-xs font-medium">Cancel</button>
                <button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 rounded-md bg-[#0F5132] px-4 py-2 text-xs font-medium text-white">
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Create Manager
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

function AdminCustomersView() {
  const [users, setUsers] = useState<EnrichedUser[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const load = useCallback(() => {
    setLoading(true);
    const qs = search.trim() ? `?role=customer&search=${encodeURIComponent(search.trim())}` : '?role=customer';
    apiRequest<{ items: EnrichedUser[] }>(`/api/admin/users${qs}`)
      .then((res) => setUsers(res.items))
      .finally(() => setLoading(false));
  }, [search]);

  useEffect(() => {
    const t = window.setTimeout(load, 200);
    return () => window.clearTimeout(t);
  }, [load]);

  const changeRole = async (userId: string, role: 'customer' | 'manager' | 'admin') => {
    try {
      await apiRequest(`/api/admin/users/${userId}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      });
      showToast(`User role updated to ${role}.`, 'success');
      load();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  return (
    <DashboardShell
      portalLabel="Platform Administration"
      title="Manage Customers"
      subtitle="Search registered customers and promote authorized users to Manager or Admin."
      navItems={NAV_ITEMS}
    >
      <div className="mb-4 max-w-sm">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customer by name or email..."
          className="w-full rounded-md border border-[#CDD4CF] bg-white px-3.5 py-2 text-sm"
        />
      </div>

      {loading ? (
        <LoadingScreen />
      ) : (
        <div className="overflow-hidden rounded-lg border border-[#E2E6E3] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E2E6E3] bg-[#F6F7F5] text-xs font-medium text-[#5F6B66]">
                <tr>
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3 text-right">Bookings</th>
                  <th className="px-5 py-3">Assign Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1EF]">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-5 py-3.5 font-medium text-[#141917]">{u.name}</td>
                    <td className="px-5 py-3.5 text-xs text-[#434E49]">{u.email}</td>
                    <td className="px-5 py-3.5 text-right font-mono-num">{u.bookingCount ?? 0}</td>
                    <td className="px-5 py-3.5">
                      <select
                        value={u.role}
                        onChange={(e) => void changeRole(u.id, e.target.value as 'customer' | 'manager' | 'admin')}
                        className="rounded-md border border-[#CDD4CF] bg-white px-2.5 py-1 text-xs"
                      >
                        <option value="customer">Customer</option>
                        <option value="manager">Catering Manager</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

function AdminPackagesView() {
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<CateringPackage | null>(null);
  const { showToast } = useToast();

  const load = useCallback(() => {
    setLoading(true);
    apiRequest<{ items: CateringPackage[] }>('/api/admin/packages')
      .then((res) => setPackages(res.items))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const togglePublish = async (pkg: CateringPackage) => {
    try {
      await apiRequest(`/api/admin/packages/${pkg.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isPublished: !pkg.isPublished }),
      });
      showToast(pkg.isPublished ? 'Package unpublished.' : 'Package published.', 'success');
      load();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await apiRequest<{ message?: string }>(`/api/admin/packages/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      showToast(res.message || 'Package removed.', 'success');
      setDeleteTarget(null);
      load();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  return (
    <DashboardShell
      portalLabel="Platform Administration"
      title="Moderate Catering Packages"
      subtitle="Inspect packages across all partners and manage storefront visibility."
      navItems={NAV_ITEMS}
    >
      {loading ? (
        <LoadingScreen />
      ) : (
        <div className="overflow-hidden rounded-lg border border-[#E2E6E3] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E2E6E3] bg-[#F6F7F5] text-xs font-medium text-[#5F6B66]">
                <tr>
                  <th className="px-5 py-3">Package</th>
                  <th className="px-5 py-3">Partner</th>
                  <th className="px-5 py-3 text-right">Price / Guest</th>
                  <th className="px-5 py-3">Visibility</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1EF]">
                {packages.map((pkg) => (
                  <tr key={pkg.id}>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-[#141917]">{pkg.name}</p>
                      <p className="text-xs text-[#5F6B66]">{pkg.categoryName} · {pkg.menuItems.length} dishes</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#434E49]">{pkg.businessName}</td>
                    <td className="px-5 py-3.5 text-right font-mono-num">{formatBDT(pkg.pricePerPerson)}</td>
                    <td className="px-5 py-3.5 text-xs font-medium">
                      <span className={pkg.isPublished ? 'text-[#0F5132]' : 'text-[#5F6B66]'}>
                        {pkg.isPublished ? 'Published' : 'Hidden'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-3 whitespace-nowrap">
                      <button type="button" onClick={() => void togglePublish(pkg)} className="text-xs font-medium text-[#0F5132] hover:underline">
                        {pkg.isPublished ? 'Unpublish' : 'Publish'}
                      </button>
                      <button type="button" onClick={() => setDeleteTarget(pkg)} className="text-xs font-medium text-[#B91C1C] hover:underline">
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Remove package?"
        description="Packages with historical bookings are unpublished safely instead of deleted."
        confirmLabel="Confirm"
        destructive
        onConfirm={() => void handleDelete()}
        onClose={() => setDeleteTarget(null)}
      />
    </DashboardShell>
  );
}

function AdminCategoriesView() {
  const [categories, setCategories] = useState<CateringCategory[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  const load = useCallback(() => {
    apiRequest<{ items: CateringCategory[] }>('/api/categories').then((res) => setCategories(res.items));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest('/api/admin/categories', {
        method: 'POST',
        body: JSON.stringify({ name, description }),
      });
      setName('');
      setDescription('');
      showToast('Category created.', 'success');
      load();
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiRequest(`/api/admin/categories/${id}`, { method: 'DELETE' });
      showToast('Category deleted.', 'success');
      load();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  return (
    <DashboardShell
      portalLabel="Platform Administration"
      title="Manage Catering Categories"
      subtitle="Create and organize storefront service categories."
      navItems={NAV_ITEMS}
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form onSubmit={handleAdd} className="rounded-lg border border-[#E2E6E3] bg-white p-5 space-y-3 h-fit lg:col-span-4">
          <h2 className="font-display text-lg font-semibold text-[#141917]">Add Category</h2>
          <input required placeholder="Category name" value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-md border border-[#CDD4CF] px-3 py-2 text-sm" />
          <textarea required rows={3} placeholder="Short description" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-md border border-[#CDD4CF] px-3 py-2 text-sm" />
          <button type="submit" disabled={saving} className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-[#0F5132] px-4 py-2 text-xs font-medium text-white">
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Create Category
          </button>
        </form>

        <div className="rounded-lg border border-[#E2E6E3] bg-white divide-y divide-[#EEF1EF] lg:col-span-8">
          {categories.map((cat) => (
            <div key={cat.id} className="flex items-start justify-between gap-4 p-4">
              <div>
                <h3 className="font-medium text-[#141917]">{cat.name}</h3>
                <p className="mt-0.5 text-xs text-[#434E49]">{cat.description}</p>
              </div>
              <button
                type="button"
                onClick={() => void handleDelete(cat.id)}
                aria-label={`Delete ${cat.name}`}
                className="rounded-md p-2 text-[#B91C1C] hover:bg-[#FDF2F2]"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}

function AdminBookingsView() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    const qs = new URLSearchParams();
    if (statusFilter !== 'all') qs.set('status', statusFilter);
    if (paymentFilter !== 'all') qs.set('paymentStatus', paymentFilter);
    if (search.trim()) qs.set('search', search.trim());
    apiRequest<{ items: Booking[] }>(`/api/bookings?${qs.toString()}`)
      .then((res) => setBookings(res.items))
      .finally(() => setLoading(false));
  }, [statusFilter, paymentFilter, search]);

  useEffect(() => {
    const t = window.setTimeout(load, 180);
    return () => window.clearTimeout(t);
  }, [load]);

  return (
    <DashboardShell
      portalLabel="Platform Administration"
      title="All Platform Bookings"
      subtitle="Audit bookings by status, customer, and payment readiness."
      navItems={NAV_ITEMS}
    >
      <div className="mb-4 flex flex-wrap gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customer, package, or code..."
          className="rounded-md border border-[#CDD4CF] bg-white px-3 py-2 text-sm min-w-[220px]"
        />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-md border border-[#CDD4CF] bg-white px-3 py-2 text-sm">
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="preparation">Preparation</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <select value={paymentFilter} onChange={(e) => setPaymentFilter(e.target.value)} className="rounded-md border border-[#CDD4CF] bg-white px-3 py-2 text-sm">
          <option value="all">All Payments</option>
          <option value="awaiting">Awaiting Payment</option>
          <option value="paid">Paid</option>
          <option value="unpaid">Due After Event</option>
        </select>
      </div>

      {loading ? (
        <LoadingScreen />
      ) : bookings.length === 0 ? (
        <EmptyState title="No bookings match filters" description="Try clearing the search or filter controls." />
      ) : (
        <div className="overflow-hidden rounded-lg border border-[#E2E6E3] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E2E6E3] bg-[#F6F7F5] text-xs font-medium text-[#5F6B66]">
                <tr>
                  <th className="px-4 py-3">Ref</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Partner</th>
                  <th className="px-4 py-3">Event Date</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1EF]">
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td className="px-4 py-3 font-mono-num text-xs">{b.bookingCode}</td>
                    <td className="px-4 py-3">{b.customerName}</td>
                    <td className="px-4 py-3 text-xs text-[#434E49]">{b.businessName}</td>
                    <td className="px-4 py-3 text-xs whitespace-nowrap">{formatDate(b.eventDate)}</td>
                    <td className="px-4 py-3 text-right font-mono-num font-medium">{formatBDT(b.totalAmount)}</td>
                    <td className="px-4 py-3"><StatusLabel status={b.status} /></td>
                    <td className="px-4 py-3"><PaymentLabel status={b.paymentStatus} bookingStatus={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

function AdminTransactionsView() {
  const [txns, setTxns] = useState<PaymentTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const load = useCallback(() => {
    setLoading(true);
    apiRequest<{ items: PaymentTransaction[] }>('/api/payments')
      .then((res) => setTxns(res.items))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleRefund = async (txnId: string) => {
    try {
      await apiRequest(`/api/admin/transactions/${txnId}/refund`, { method: 'POST' });
      showToast('Transaction marked as refunded.', 'success');
      load();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  return (
    <DashboardShell
      portalLabel="Platform Administration"
      title="Transactions Ledger"
      subtitle="Verified payment history and refund controls across CaterPro."
      navItems={NAV_ITEMS}
    >
      {loading ? (
        <LoadingScreen />
      ) : (
        <div className="overflow-hidden rounded-lg border border-[#E2E6E3] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E2E6E3] bg-[#F6F7F5] text-xs font-medium text-[#5F6B66]">
                <tr>
                  <th className="px-4 py-3">Transaction ID</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Partner</th>
                  <th className="px-4 py-3">Method</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1EF]">
                {txns.map((t) => (
                  <tr key={t.id}>
                    <td className="px-4 py-3 font-mono-num text-xs">{t.transactionId}</td>
                    <td className="px-4 py-3">{t.customerName}</td>
                    <td className="px-4 py-3 text-xs text-[#434E49]">{t.businessName}</td>
                    <td className="px-4 py-3 text-xs">{t.method}</td>
                    <td className="px-4 py-3 text-right font-mono-num font-medium">{formatBDT(t.amount)}</td>
                    <td className="px-4 py-3"><PaymentLabel status={t.status} /></td>
                    <td className="px-4 py-3 text-right">
                      {t.status === 'paid' && (
                        <button
                          type="button"
                          onClick={() => void handleRefund(t.id)}
                          className="text-xs font-medium text-[#B91C1C] hover:underline"
                        >
                          Refund
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
