import { useEffect, useState, useCallback, type FormEvent } from 'react';
import {
  LayoutDashboard,
  Package,
  Inbox,
  CalendarClock,
  CreditCard,
  Building2,
  Plus,
  Trash2,
  Pencil,
  Loader2,
  X,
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
import { useAuth } from '../context/AuthContext.tsx';
import { useToast } from '../context/ToastContext.tsx';
import {
  StatusLabel,
  PaymentLabel,
  ConfirmModal,
  EmptyState,
  LoadingScreen,
  SafeImage,
} from '../components/ui/Primitives.tsx';
import type {
  Booking,
  CateringCategory,
  CateringPackage,
  FoodCategory,
  ManagerAnalytics,
  MenuItem,
  PaymentTransaction,
  User,
} from '../../shared/types.ts';

const NAV_ITEMS: SidebarNavItem[] = [
  { label: 'Overview', to: '/dashboard/manager', icon: <LayoutDashboard className="h-4 w-4" />, exact: true },
  { label: 'Manage Packages', to: '/dashboard/manager/packages', icon: <Package className="h-4 w-4" /> },
  { label: 'Booking Requests', to: '/dashboard/manager/bookings', icon: <Inbox className="h-4 w-4" /> },
  { label: 'Confirmed Events', to: '/dashboard/manager/events', icon: <CalendarClock className="h-4 w-4" /> },
  { label: 'Payments & Revenue', to: '/dashboard/manager/payments', icon: <CreditCard className="h-4 w-4" /> },
  { label: 'Business Profile', to: '/dashboard/manager/profile', icon: <Building2 className="h-4 w-4" /> },
];

export function ManagerDashboard() {
  const { pathname } = useRouter();
  if (pathname === '/dashboard/manager/packages') return <ManagerPackagesView />;
  if (pathname === '/dashboard/manager/bookings') return <ManagerBookingsView />;
  if (pathname === '/dashboard/manager/events') return <ManagerEventsView />;
  if (pathname === '/dashboard/manager/payments') return <ManagerPaymentsView />;
  if (pathname === '/dashboard/manager/profile') return <ManagerProfileView />;
  return <ManagerOverviewView />;
}

function ManagerOverviewView() {
  const [analytics, setAnalytics] = useState<ManagerAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<ManagerAnalytics>('/api/analytics/manager')
      .then((res) => setAnalytics(res))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell
      portalLabel="Catering Manager Portal"
      title="Business Overview"
      subtitle="Aggregated packages, bookings, event delivery, and verified revenue metrics."
      navItems={NAV_ITEMS}
    >
      {loading || !analytics ? (
        <LoadingScreen />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
            {[
              { label: 'Total Packages', value: analytics.totalPackages },
              { label: 'Booking Requests', value: analytics.totalBookingRequests },
              { label: 'Confirmed / Active', value: analytics.confirmedBookings },
              { label: 'Completed Events', value: analytics.completedEvents },
              { label: 'Revenue Received', value: formatBDT(analytics.totalRevenueReceived), mono: true },
              { label: 'Awaiting Payment', value: `${analytics.awaitingPaymentCount} (${formatBDT(analytics.awaitingPaymentAmount)})`, mono: true },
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
              <h2 className="font-display text-lg font-semibold text-[#141917]">Monthly Verified Revenue</h2>
              <p className="text-xs text-[#5F6B66]">Aggregated server-side in BDT</p>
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
              <h2 className="font-display text-lg font-semibold text-[#141917]">Status Breakdown</h2>
              <div className="mt-4 space-y-3">
                {analytics.statusDistribution.length === 0 ? (
                  <p className="text-xs text-[#5F6B66]">No bookings received yet.</p>
                ) : (
                  analytics.statusDistribution.map((s) => (
                    <div key={s.status} className="flex items-center justify-between text-sm border-b border-[#EEF1EF] pb-2">
                      <span className="text-[#434E49]">{s.label}</span>
                      <span className="font-mono-num font-semibold text-[#141917]">{s.count}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

const EMPTY_MENU_ITEM = (): MenuItem => ({
  id: `mi_${Date.now()}_${Math.random().toString(16).slice(2, 6)}`,
  name: '',
  description: '',
  category: 'Main Course',
});

function ManagerPackagesView() {
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [categories, setCategories] = useState<CateringCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<CateringPackage | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CateringPackage | null>(null);
  const [saving, setSaving] = useState(false);

  // Form state with embedded menu items inside package
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [pricePerPerson, setPricePerPerson] = useState(500);
  const [minGuests, setMinGuests] = useState(30);
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([EMPTY_MENU_ITEM()]);

  const { showToast } = useToast();

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([
      apiRequest<{ items: CateringPackage[] }>('/api/manager/packages'),
      apiRequest<{ items: CateringCategory[] }>('/api/categories'),
    ])
      .then(([p, c]) => {
        setPackages(p.items);
        setCategories(c.items);
        if (!categoryId && c.items[0]) setCategoryId(c.items[0].id);
      })
      .finally(() => setLoading(false));
  }, [categoryId]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setCategoryId(categories[0]?.id || '');
    setImageUrl('');
    setPricePerPerson(500);
    setMinGuests(30);
    setAdditionalInfo('');
    setIsPublished(true);
    setMenuItems([EMPTY_MENU_ITEM()]);
    setEditorOpen(true);
  };

  const openEdit = (pkg: CateringPackage) => {
    setEditing(pkg);
    setName(pkg.name);
    setDescription(pkg.description);
    setCategoryId(pkg.categoryId);
    setImageUrl(pkg.imageUrl);
    setPricePerPerson(pkg.pricePerPerson);
    setMinGuests(pkg.minGuests);
    setAdditionalInfo(pkg.additionalInfo);
    setIsPublished(pkg.isPublished);
    setMenuItems(pkg.menuItems.map((m) => ({ ...m })));
    setEditorOpen(true);
  };

  const updateMenuItem = (idx: number, patch: Partial<MenuItem>) => {
    setMenuItems((prev) => prev.map((item, i) => (i === idx ? { ...item, ...patch } : item)));
  };

  const handleSavePackage = async (e: FormEvent) => {
    e.preventDefault();
    const cleanedMenu = menuItems.filter((m) => m.name.trim() && m.description.trim());
    if (cleanedMenu.length === 0) {
      showToast('Add at least one complete menu item to the package.', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name,
        description,
        categoryId,
        imageUrl: imageUrl.trim() || undefined,
        pricePerPerson,
        minGuests,
        additionalInfo,
        isPublished,
        menuItems: cleanedMenu,
      };
      if (editing) {
        await apiRequest(`/api/manager/packages/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showToast('Package updated with embedded menu items.', 'success');
      } else {
        await apiRequest('/api/manager/packages', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('New catering package published.', 'success');
      }
      setEditorOpen(false);
      load();
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await apiRequest<{ archived?: boolean; message?: string }>(
        `/api/manager/packages/${deleteTarget.id}`,
        { method: 'DELETE' },
      );
      showToast(res.message || 'Package deleted.', res.archived ? 'info' : 'success');
      setDeleteTarget(null);
      load();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  return (
    <DashboardShell
      portalLabel="Catering Manager Portal"
      title="Manage Catering Packages"
      subtitle="Create and update packages along with their embedded food menus."
      navItems={NAV_ITEMS}
      headerAction={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#0F5132] px-4 py-2 text-xs font-medium text-white hover:bg-[#0A3C25] whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5" />
          New Package
        </button>
      }
    >
      {loading ? (
        <LoadingScreen />
      ) : packages.length === 0 ? (
        <EmptyState
          title="No catering packages created yet"
          description="Publish your first catering package with a fixed per-person rate and complete menu."
          action={
            <button
              type="button"
              onClick={openCreate}
              className="rounded-md bg-[#0F5132] px-4 py-2 text-sm font-medium text-white"
            >
              Create First Package
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {packages.map((pkg) => (
            <div key={pkg.id} className="flex flex-col overflow-hidden rounded-lg border border-[#E2E6E3] bg-white">
              <div className="aspect-[4/3] w-full overflow-hidden">
                <SafeImage src={pkg.imageUrl} alt={pkg.name} className="h-full w-full object-cover" />
              </div>
              <div className="flex flex-1 flex-col p-4">
                <p className="text-xs text-[#5F6B66]">
                  {pkg.categoryName} · {pkg.isPublished ? 'Published' : 'Unpublished'} · {pkg.menuItems.length} dishes
                </p>
                <h3 className="mt-1 font-display text-base font-semibold text-[#141917]">{pkg.name}</h3>
                <p className="mt-1 font-mono-num text-sm font-semibold text-[#0F5132]">
                  {formatBDT(pkg.pricePerPerson)} / person · Min {pkg.minGuests}
                </p>
                <div className="mt-auto pt-4 flex items-center justify-end gap-2 border-t border-[#EEF1EF]">
                  <button
                    type="button"
                    onClick={() => openEdit(pkg)}
                    className="inline-flex items-center gap-1 rounded-md border border-[#CDD4CF] px-3 py-1.5 text-xs font-medium text-[#141917] hover:bg-[#F6F7F5]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(pkg)}
                    className="inline-flex items-center gap-1 rounded-md border border-[#E2E6E3] px-3 py-1.5 text-xs font-medium text-[#B91C1C] hover:bg-[#FDF2F2]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#141917]/40 p-4 overflow-y-auto">
          <div className="my-8 w-full max-w-2xl rounded-lg border border-[#E2E6E3] bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E2E6E3] pb-3">
              <h2 className="font-display text-xl font-semibold text-[#141917]">
                {editing ? 'Edit Catering Package' : 'Create Catering Package'}
              </h2>
              <button type="button" onClick={() => setEditorOpen(false)} aria-label="Close modal">
                <X className="h-5 w-5 text-[#5F6B66]" />
              </button>
            </div>

            <form onSubmit={handleSavePackage} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#141917]">Package Name</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-md border border-[#CDD4CF] px-3 py-2 text-sm focus:border-[#0F5132] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#141917]">Category</label>
                  <select
                    required
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full rounded-md border border-[#CDD4CF] bg-white px-3 py-2 text-sm focus:border-[#0F5132] focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#141917]">Package Description</label>
                <textarea
                  rows={2}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-md border border-[#CDD4CF] px-3 py-2 text-sm focus:border-[#0F5132] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#141917]">Fixed Price / Person (BDT)</label>
                  <input
                    type="number"
                    required
                    min={100}
                    value={pricePerPerson}
                    onChange={(e) => setPricePerPerson(Number(e.target.value))}
                    className="w-full rounded-md border border-[#CDD4CF] px-3 py-2 text-sm font-mono-num"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#141917]">Min Guests</label>
                  <input
                    type="number"
                    required
                    min={5}
                    value={minGuests}
                    onChange={(e) => setMinGuests(Number(e.target.value))}
                    className="w-full rounded-md border border-[#CDD4CF] px-3 py-2 text-sm font-mono-num"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2 text-xs font-medium text-[#141917]">
                    <input
                      type="checkbox"
                      checked={isPublished}
                      onChange={(e) => setIsPublished(e.target.checked)}
                    />
                    Publish on storefront
                  </label>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#141917]">Package Image URL (optional)</label>
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="Leave blank to use category cover"
                  className="w-full rounded-md border border-[#CDD4CF] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#141917]">Additional Service Info</label>
                <input
                  type="text"
                  value={additionalInfo}
                  onChange={(e) => setAdditionalInfo(e.target.value)}
                  placeholder="Equipment, staff, setup lead time..."
                  className="w-full rounded-md border border-[#CDD4CF] px-3 py-2 text-sm"
                />
              </div>

              {/* Embedded Menu Builder inside package */}
              <div className="border-t border-[#E2E6E3] pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-[#141917]">Included Menu Items</h3>
                    <p className="text-xs text-[#5F6B66]">Saved directly inside this package.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMenuItems((prev) => [...prev, EMPTY_MENU_ITEM()])}
                    className="inline-flex items-center gap-1 rounded-md border border-[#0F5132] px-2.5 py-1 text-xs font-medium text-[#0F5132]"
                  >
                    <Plus className="h-3 w-3" />
                    Add Dish
                  </button>
                </div>

                <div className="mt-3 space-y-3">
                  {menuItems.map((item, idx) => (
                    <div key={item.id} className="rounded-md border border-[#E2E6E3] bg-[#F6F7F5] p-3 space-y-2">
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                        <input
                          required
                          placeholder="Dish name"
                          value={item.name}
                          onChange={(e) => updateMenuItem(idx, { name: e.target.value })}
                          className="sm:col-span-6 rounded-md border border-[#CDD4CF] bg-white px-2.5 py-1.5 text-xs"
                        />
                        <select
                          value={item.category}
                          onChange={(e) => updateMenuItem(idx, { category: e.target.value as FoodCategory })}
                          className="sm:col-span-4 rounded-md border border-[#CDD4CF] bg-white px-2.5 py-1.5 text-xs"
                        >
                          <option value="Appetizer">Appetizer</option>
                          <option value="Main Course">Main Course</option>
                          <option value="Side Dish">Side Dish</option>
                          <option value="Dessert">Dessert</option>
                          <option value="Beverage">Beverage</option>
                        </select>
                        <button
                          type="button"
                          disabled={menuItems.length <= 1}
                          onClick={() => setMenuItems((prev) => prev.filter((_, i) => i !== idx))}
                          className="sm:col-span-2 rounded-md border border-[#E2E6E3] bg-white px-2 py-1.5 text-xs text-[#B91C1C] disabled:opacity-40"
                        >
                          Remove
                        </button>
                      </div>
                      <input
                        required
                        placeholder="Short dish description"
                        value={item.description}
                        onChange={(e) => updateMenuItem(idx, { description: e.target.value })}
                        className="w-full rounded-md border border-[#CDD4CF] bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-[#E2E6E3] pt-4">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="rounded-md border border-[#CDD4CF] px-4 py-2 text-sm font-medium text-[#141917]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-md bg-[#0F5132] px-5 py-2 text-sm font-medium text-white hover:bg-[#0A3C25]"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editing ? 'Save Changes' : 'Publish Package'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete catering package?"
        description="If existing bookings reference this package, it will be unpublished instead to preserve booking records."
        confirmLabel="Continue"
        destructive
        onConfirm={() => void handleDelete()}
        onClose={() => setDeleteTarget(null)}
      />
    </DashboardShell>
  );
}

function ManagerBookingsView() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const load = useCallback(() => {
    setLoading(true);
    apiRequest<{ items: Booking[] }>('/api/bookings')
      .then((res) => setBookings(res.items))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleDecision = async (bookingId: string, decision: 'accept' | 'reject') => {
    try {
      await apiRequest(`/api/bookings/${bookingId}/decision`, {
        method: 'POST',
        body: JSON.stringify({ decision }),
      });
      showToast(decision === 'accept' ? 'Booking confirmed.' : 'Booking request declined.', 'success');
      load();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  return (
    <DashboardShell
      portalLabel="Catering Manager Portal"
      title="Booking Requests"
      subtitle="Review customer event requests at your fixed package price."
      navItems={NAV_ITEMS}
    >
      {loading ? (
        <LoadingScreen />
      ) : bookings.length === 0 ? (
        <EmptyState title="No booking requests yet" description="Incoming customer requests for your packages will appear here." />
      ) : (
        <div className="overflow-hidden rounded-lg border border-[#E2E6E3] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E2E6E3] bg-[#F6F7F5] text-xs font-medium text-[#5F6B66]">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Package & Event</th>
                  <th className="px-4 py-3">Date & Venue</th>
                  <th className="px-4 py-3 text-right">Guests</th>
                  <th className="px-4 py-3 text-right">Fixed Total</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Decision</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1EF]">
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-[#141917]">{b.customerName}</p>
                      <p className="text-xs text-[#5F6B66]">{b.customerPhone}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-[#141917]">{b.packageName}</p>
                      <p className="text-xs text-[#5F6B66]">{b.eventType}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#434E49]">
                      <p>{formatDate(b.eventDate)}</p>
                      <p className="text-[#5F6B66]">{b.eventLocation}</p>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono-num">{b.guestCount}</td>
                    <td className="px-4 py-3.5 text-right font-mono-num font-medium">{formatBDT(b.totalAmount)}</td>
                    <td className="px-4 py-3.5"><StatusLabel status={b.status} /></td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      {b.status === 'pending' ? (
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => void handleDecision(b.id, 'accept')}
                            className="rounded-md bg-[#0F5132] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#0A3C25]"
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDecision(b.id, 'reject')}
                            className="rounded-md border border-[#E2E6E3] px-2.5 py-1 text-xs font-medium text-[#B91C1C]"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-[#5F6B66]">Reviewed</span>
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

function ManagerEventsView() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const load = useCallback(() => {
    setLoading(true);
    apiRequest<{ items: Booking[] }>('/api/bookings')
      .then((res) =>
        setBookings(
          res.items
            .filter((b) => ['confirmed', 'preparation', 'in_progress', 'completed'].includes(b.status))
            .sort((a, b) => a.eventDate.localeCompare(b.eventDate)),
        ),
      )
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const nextAction: Record<string, { status: 'preparation' | 'in_progress' | 'completed'; label: string } | null> = {
    confirmed: { status: 'preparation', label: 'Start Preparation' },
    preparation: { status: 'in_progress', label: 'Mark In Progress' },
    in_progress: { status: 'completed', label: 'Mark Completed' },
    completed: null,
  };

  const advance = async (bookingId: string, status: 'preparation' | 'in_progress' | 'completed') => {
    try {
      await apiRequest(`/api/bookings/${bookingId}/status`, {
        method: 'POST',
        body: JSON.stringify({ status }),
      });
      showToast(`Event moved to ${status.replace('_', ' ')}.`, 'success');
      load();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  return (
    <DashboardShell
      portalLabel="Catering Manager Portal"
      title="Confirmed Events & Schedule"
      subtitle="Advance confirmed bookings through Preparation, In Progress, and Completed. Payments unlock automatically after completion."
      navItems={NAV_ITEMS}
    >
      {loading ? (
        <LoadingScreen />
      ) : bookings.length === 0 ? (
        <EmptyState title="No confirmed events yet" description="Accept pending booking requests to populate your event calendar." />
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => {
            const action = nextAction[b.status];
            return (
              <div
                key={b.id}
                className="flex flex-col justify-between gap-4 rounded-lg border border-[#E2E6E3] bg-white p-5 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono-num text-xs font-semibold text-[#0F5132]">{formatDate(b.eventDate)}</span>
                    <StatusLabel status={b.status} />
                    <PaymentLabel status={b.paymentStatus} bookingStatus={b.status} />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#141917]">
                    {b.eventType} — {b.packageName}
                  </h3>
                  <p className="text-xs text-[#434E49]">
                    {b.customerName} · {b.guestCount} guests · {b.eventLocation} · <span className="font-mono-num font-medium">{formatBDT(b.totalAmount)}</span>
                  </p>
                </div>
                {action ? (
                  <button
                    type="button"
                    onClick={() => void advance(b.id, action.status)}
                    className="rounded-md bg-[#0F5132] px-4 py-2 text-xs font-medium text-white hover:bg-[#0A3C25] whitespace-nowrap shrink-0"
                  >
                    {action.label}
                  </button>
                ) : (
                  <span className="text-xs text-[#5F6B66] whitespace-nowrap shrink-0">
                    {b.paymentStatus === 'paid' ? 'Settled' : 'Customer Payment Pending'}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </DashboardShell>
  );
}

function ManagerPaymentsView() {
  const [txns, setTxns] = useState<PaymentTransaction[]>([]);
  const [analytics, setAnalytics] = useState<ManagerAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiRequest<{ items: PaymentTransaction[] }>('/api/payments'),
      apiRequest<ManagerAnalytics>('/api/analytics/manager'),
    ])
      .then(([p, a]) => {
        setTxns(p.items);
        setAnalytics(a);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell
      portalLabel="Catering Manager Portal"
      title="Payments & Revenue"
      subtitle="Payment status updates strictly after backend payment verification."
      navItems={NAV_ITEMS}
    >
      {loading || !analytics ? (
        <LoadingScreen />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-lg border border-[#E2E6E3] bg-white p-5">
              <p className="text-xs text-[#5F6B66]">Total Revenue Received</p>
              <p className="mt-2 font-mono-num text-xl font-semibold text-[#0F5132]">
                {formatBDT(analytics.totalRevenueReceived)}
              </p>
            </div>
            <div className="rounded-lg border border-[#E2E6E3] bg-white p-5">
              <p className="text-xs text-[#5F6B66]">Successful Transactions</p>
              <p className="mt-2 font-mono-num text-xl font-semibold text-[#141917]">
                {analytics.successfulTransactions}
              </p>
            </div>
            <div className="rounded-lg border border-[#E2E6E3] bg-white p-5">
              <p className="text-xs text-[#5F6B66]">Completed Events Awaiting Payment</p>
              <p className="mt-2 font-mono-num text-xl font-semibold text-[#B45309]">
                {analytics.awaitingPaymentCount} · {formatBDT(analytics.awaitingPaymentAmount)}
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-[#E2E6E3] bg-white">
            {txns.length === 0 ? (
              <div className="p-6">
                <EmptyState title="No verified payments yet" description="Once a customer pays after an event is marked Completed, it will appear here." />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#E2E6E3] bg-[#F6F7F5] text-xs font-medium text-[#5F6B66]">
                    <tr>
                      <th className="px-5 py-3">Transaction ID</th>
                      <th className="px-5 py-3">Customer</th>
                      <th className="px-5 py-3">Package</th>
                      <th className="px-5 py-3">Method</th>
                      <th className="px-5 py-3 text-right">Amount</th>
                      <th className="px-5 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF1EF]">
                    {txns.map((t) => (
                      <tr key={t.id}>
                        <td className="px-5 py-3 font-mono-num text-xs">{t.transactionId}</td>
                        <td className="px-5 py-3">{t.customerName}</td>
                        <td className="px-5 py-3 text-xs text-[#434E49]">{t.packageName}</td>
                        <td className="px-5 py-3 text-xs">{t.method}</td>
                        <td className="px-5 py-3 text-right font-mono-num font-medium">{formatBDT(t.amount)}</td>
                        <td className="px-5 py-3"><PaymentLabel status={t.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

function ManagerProfileView() {
  const { user, setUser } = useAuth();
  const { showToast } = useToast();
  const [name, setName] = useState(user?.name || '');
  const [businessName, setBusinessName] = useState(user?.businessName || '');
  const [businessDescription, setBusinessDescription] = useState(user?.businessDescription || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiRequest<{ user: User }>('/api/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({ name, businessName, businessDescription, phone, address }),
      });
      setUser(res.user);
      showToast('Business profile saved.', 'success');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell
      portalLabel="Catering Manager Portal"
      title="Business Profile"
      subtitle="Displayed on all of your published catering packages."
      navItems={NAV_ITEMS}
    >
      <form onSubmit={handleSave} className="max-w-xl rounded-lg border border-[#E2E6E3] bg-white p-6 space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#141917]">Manager Name</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-md border border-[#CDD4CF] px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#141917]">Catering Business Name</label>
          <input required value={businessName} onChange={(e) => setBusinessName(e.target.value)} className="w-full rounded-md border border-[#CDD4CF] px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#141917]">Business Description</label>
          <textarea rows={3} value={businessDescription} onChange={(e) => setBusinessDescription(e.target.value)} className="w-full rounded-md border border-[#CDD4CF] px-3 py-2 text-sm" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#141917]">Contact Phone</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-md border border-[#CDD4CF] px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#141917]">Kitchen Address</label>
            <input value={address} onChange={(e) => setAddress(e.target.value)} className="w-full rounded-md border border-[#CDD4CF] px-3 py-2 text-sm" />
          </div>
        </div>
        <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-md bg-[#0F5132] px-5 py-2.5 text-sm font-medium text-white">
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          Save Business Profile
        </button>
      </form>
    </DashboardShell>
  );
}
