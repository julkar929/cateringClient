import { useEffect, useState, useCallback, type FormEvent } from 'react';
import {
  LayoutDashboard,
  UtensilsCrossed,
  CalendarDays,
  Heart,
  User as UserIcon,
  ArrowLeft,
  Download,
  Loader2,
  CheckCircle2,
  CreditCard,
  Star,
} from 'lucide-react';
import { DashboardShell, type SidebarNavItem } from '../components/DashboardShell.tsx';
import { Link, useRouter, matchDynamicPath } from '../lib/router.tsx';
import { apiRequest, formatBDT, formatDate, generateBookingPdf } from '../lib/api.ts';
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
  CateringPackage,
  CustomerAnalytics,
  PaymentTransaction,
  Review,
  User,
} from '../../shared/types.ts';

const NAV_ITEMS: SidebarNavItem[] = [
  { label: 'Overview', to: '/dashboard/customer', icon: <LayoutDashboard className="h-4 w-4" />, exact: true },
  { label: 'Explore Packages', to: '/dashboard/customer/packages', icon: <UtensilsCrossed className="h-4 w-4" /> },
  { label: 'My Bookings', to: '/dashboard/customer/bookings', icon: <CalendarDays className="h-4 w-4" /> },
  { label: 'Wishlist', to: '/dashboard/customer/wishlist', icon: <Heart className="h-4 w-4" /> },
  { label: 'Profile', to: '/dashboard/customer/profile', icon: <UserIcon className="h-4 w-4" /> },
];

export function CustomerDashboard() {
  const { pathname } = useRouter();
  const detailMatch = matchDynamicPath('/dashboard/customer/bookings/:id', pathname);

  if (detailMatch) {
    return <CustomerBookingDetailView id={detailMatch.id} />;
  }
  if (pathname === '/dashboard/customer/packages') return <CustomerExplorePackagesView />;
  if (pathname === '/dashboard/customer/bookings') return <CustomerBookingsView />;
  if (pathname === '/dashboard/customer/wishlist') return <CustomerWishlistView />;
  if (pathname === '/dashboard/customer/profile') return <CustomerProfileView />;
  return <CustomerOverviewView />;
}

function CustomerOverviewView() {
  const [analytics, setAnalytics] = useState<CustomerAnalytics | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [payments, setPayments] = useState<PaymentTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiRequest<CustomerAnalytics>('/api/analytics/customer'),
      apiRequest<{ items: Booking[] }>('/api/bookings'),
      apiRequest<{ items: PaymentTransaction[] }>('/api/payments'),
    ])
      .then(([a, b, p]) => {
        setAnalytics(a);
        setBookings(b.items);
        setPayments(p.items);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell
      portalLabel="Customer Workspace"
      title="Dashboard Overview"
      subtitle="Track bookings, upcoming catering milestones, and verified payments."
      navItems={NAV_ITEMS}
      headerAction={
        <Link
          to="/packages"
          className="rounded-md bg-[#0F5132] px-4 py-2 text-xs font-medium text-white hover:bg-[#0A3C25] whitespace-nowrap"
        >
          Book Catering
        </Link>
      }
    >
      {loading ? (
        <LoadingScreen label="Loading your booking summary..." />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            {[
              { label: 'Total Bookings', value: analytics?.totalBookings ?? 0 },
              { label: 'Pending Requests', value: analytics?.pendingRequests ?? 0 },
              { label: 'Confirmed Bookings', value: analytics?.confirmedBookings ?? 0 },
              { label: 'Completed Events', value: analytics?.completedEvents ?? 0 },
              { label: 'Total Amount Paid', value: formatBDT(analytics?.totalAmountPaid ?? 0), mono: true },
            ].map((kpi) => (
              <div key={kpi.label} className="rounded-lg border border-[#E2E6E3] bg-white p-5">
                <p className="text-xs text-[#5F6B66]">{kpi.label}</p>
                <p className={`mt-2 text-xl font-semibold text-[#141917] ${kpi.mono ? 'font-mono-num' : 'tabular-nums'}`}>
                  {kpi.value}
                </p>
              </div>
            ))}
          </div>

          {analytics && analytics.awaitingPaymentCount > 0 && (
            <div className="flex flex-col justify-between gap-3 rounded-lg border border-[#B45309]/30 bg-[#FDF4E7] p-4 sm:flex-row sm:items-center">
              <div className="text-sm text-[#141917]">
                You have <strong className="tabular-nums">{analytics.awaitingPaymentCount}</strong> completed event{analytics.awaitingPaymentCount === 1 ? '' : 's'} ready for full payment.
              </div>
              <Link
                to="/dashboard/customer/bookings"
                className="rounded-md bg-[#B45309] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#92400E] whitespace-nowrap"
              >
                View & Pay
              </Link>
            </div>
          )}

          <div className="rounded-lg border border-[#E2E6E3] bg-white">
            <div className="flex items-center justify-between border-b border-[#E2E6E3] px-5 py-4">
              <h2 className="font-display text-lg font-semibold text-[#141917]">Recent Bookings</h2>
              <Link to="/dashboard/customer/bookings" className="text-xs font-medium text-[#0F5132] hover:underline">
                View all
              </Link>
            </div>
            {bookings.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  title="No bookings yet"
                  description="Explore verified catering packages and submit your first event request."
                  action={
                    <Link to="/packages" className="rounded-md bg-[#0F5132] px-4 py-2 text-sm font-medium text-white">
                      Explore Packages
                    </Link>
                  }
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#E2E6E3] bg-[#F6F7F5] text-xs font-medium text-[#5F6B66]">
                    <tr>
                      <th className="px-5 py-3">Package</th>
                      <th className="px-5 py-3">Event Date</th>
                      <th className="px-5 py-3 text-right">Guests</th>
                      <th className="px-5 py-3 text-right">Total Amount</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3">Payment</th>
                      <th className="px-5 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF1EF]">
                    {bookings.slice(0, 5).map((b) => (
                      <tr key={b.id} className="hover:bg-[#F6F7F5]/60">
                        <td className="px-5 py-3.5">
                          <p className="font-medium text-[#141917]">{b.packageName}</p>
                          <p className="text-xs text-[#5F6B66] font-mono-num">{b.bookingCode}</p>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-[#434E49] whitespace-nowrap">{formatDate(b.eventDate)}</td>
                        <td className="px-5 py-3.5 text-right font-mono-num text-[#141917]">{b.guestCount}</td>
                        <td className="px-5 py-3.5 text-right font-mono-num font-medium text-[#141917] whitespace-nowrap">
                          {formatBDT(b.totalAmount)}
                        </td>
                        <td className="px-5 py-3.5"><StatusLabel status={b.status} /></td>
                        <td className="px-5 py-3.5"><PaymentLabel status={b.paymentStatus} bookingStatus={b.status} /></td>
                        <td className="px-5 py-3.5 text-right">
                          <Link
                            to={`/dashboard/customer/bookings/${b.id}`}
                            className="text-xs font-medium text-[#0F5132] hover:underline whitespace-nowrap"
                          >
                            Details
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {payments.length > 0 && (
            <div className="rounded-lg border border-[#E2E6E3] bg-white">
              <div className="border-b border-[#E2E6E3] px-5 py-4">
                <h2 className="font-display text-lg font-semibold text-[#141917]">Payment History</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#E2E6E3] bg-[#F6F7F5] text-xs font-medium text-[#5F6B66]">
                    <tr>
                      <th className="px-5 py-3">Transaction ID</th>
                      <th className="px-5 py-3">Booking</th>
                      <th className="px-5 py-3">Method</th>
                      <th className="px-5 py-3 text-right">Amount</th>
                      <th className="px-5 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF1EF]">
                    {payments.map((t) => (
                      <tr key={t.id}>
                        <td className="px-5 py-3 font-mono-num text-xs text-[#141917]">{t.transactionId}</td>
                        <td className="px-5 py-3 text-xs text-[#434E49]">{t.packageName}</td>
                        <td className="px-5 py-3 text-xs text-[#434E49]">{t.method}</td>
                        <td className="px-5 py-3 text-right font-mono-num text-[#141917]">{formatBDT(t.amount)}</td>
                        <td className="px-5 py-3"><PaymentLabel status={t.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </DashboardShell>
  );
}

function CustomerExplorePackagesView() {
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ items: CateringPackage[] }>('/api/packages?limit=24')
      .then((res) => setPackages(res.items))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell
      portalLabel="Customer Workspace"
      title="Explore Catering Packages"
      subtitle="Select any package to review included dishes and submit a booking request."
      navItems={NAV_ITEMS}
    >
      {loading ? (
        <LoadingScreen />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {packages.map((pkg) => (
            <div key={pkg.id} className="flex h-full flex-col overflow-hidden rounded-lg border border-[#E2E6E3] bg-white">
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#EEF1EF]">
                <SafeImage src={pkg.imageUrl} alt={pkg.name} className="h-full w-full object-cover" />
              </div>
              <div className="flex flex-1 flex-col p-4">
                <p className="text-xs text-[#5F6B66]">{pkg.categoryName} · Min {pkg.minGuests} guests</p>
                <h3 className="mt-1 font-display text-base font-semibold text-[#141917]">{pkg.name}</h3>
                <p className="mt-1.5 text-xs text-[#434E49] line-clamp-2">{pkg.description}</p>
                <div className="mt-auto pt-4 flex items-center justify-between border-t border-[#EEF1EF]">
                  <span className="font-mono-num text-sm font-semibold text-[#141917]">
                    {formatBDT(pkg.pricePerPerson)} / guest
                  </span>
                  <Link
                    to={`/packages/${pkg.id}`}
                    className="rounded-md bg-[#0F5132] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#0A3C25]"
                  >
                    View & Book
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}

function CustomerBookingsView() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [cancelling, setCancelling] = useState(false);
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

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await apiRequest(`/api/bookings/${cancelTarget.id}/cancel`, { method: 'POST' });
      showToast('Booking request cancelled.', 'success');
      setCancelTarget(null);
      load();
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <DashboardShell
      portalLabel="Customer Workspace"
      title="My Bookings"
      subtitle="All booking requests, live progress, and completed payment records."
      navItems={NAV_ITEMS}
    >
      {loading ? (
        <LoadingScreen />
      ) : bookings.length === 0 ? (
        <EmptyState
          title="No booking requests submitted"
          description="Choose a catering package to send your first booking request."
          action={
            <Link to="/packages" className="rounded-md bg-[#0F5132] px-4 py-2 text-sm font-medium text-white">
              Browse Packages
            </Link>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-[#E2E6E3] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E2E6E3] bg-[#F6F7F5] text-xs font-medium text-[#5F6B66]">
                <tr>
                  <th className="px-5 py-3">Package & Ref</th>
                  <th className="px-5 py-3">Event Date</th>
                  <th className="px-5 py-3 text-right">Guests</th>
                  <th className="px-5 py-3 text-right">Total</th>
                  <th className="px-5 py-3">Booking Status</th>
                  <th className="px-5 py-3">Payment Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1EF]">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-[#F6F7F5]/60">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-[#141917]">{b.packageName}</p>
                      <p className="text-xs text-[#5F6B66] font-mono-num">{b.bookingCode}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#434E49] whitespace-nowrap">{formatDate(b.eventDate)}</td>
                    <td className="px-5 py-3.5 text-right font-mono-num">{b.guestCount}</td>
                    <td className="px-5 py-3.5 text-right font-mono-num font-medium whitespace-nowrap">
                      {formatBDT(b.totalAmount)}
                    </td>
                    <td className="px-5 py-3.5"><StatusLabel status={b.status} /></td>
                    <td className="px-5 py-3.5"><PaymentLabel status={b.paymentStatus} bookingStatus={b.status} /></td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap space-x-3">
                      {b.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => setCancelTarget(b)}
                          className="text-xs font-medium text-[#B91C1C] hover:underline"
                        >
                          Cancel
                        </button>
                      )}
                      <Link
                        to={`/dashboard/customer/bookings/${b.id}`}
                        className="text-xs font-medium text-[#0F5132] hover:underline"
                      >
                        {b.status === 'completed' && b.paymentStatus !== 'paid' ? 'Pay Now' : 'View Details'}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(cancelTarget)}
        title="Cancel booking request?"
        description={
          cancelTarget
            ? `Are you sure you want to cancel ${cancelTarget.bookingCode} (${cancelTarget.packageName})?`
            : ''
        }
        confirmLabel="Yes, Cancel Request"
        destructive
        loading={cancelling}
        onConfirm={() => void handleCancel()}
        onClose={() => setCancelTarget(null)}
      />
    </DashboardShell>
  );
}

function CustomerBookingDetailView({ id }: { id: string }) {
  const [booking, setBooking] = useState<Booking | null>(null);
  const [transaction, setTransaction] = useState<PaymentTransaction | null>(null);
  const [review, setReview] = useState<Review | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const { showToast } = useToast();

  const load = useCallback(() => {
    setLoading(true);
    apiRequest<{ booking: Booking; transaction: PaymentTransaction | null; review: Review | null }>(
      `/api/bookings/${encodeURIComponent(id)}`,
    )
      .then((res) => {
        setBooking(res.booking);
        setTransaction(res.transaction);
        setReview(res.review);
      })
      .catch((err) => showToast((err as Error).message, 'error'))
      .finally(() => setLoading(false));
  }, [id, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handlePay = async () => {
    if (!booking) return;
    setPaying(true);
    try {
      const res = await apiRequest<{ url: string }>('/api/payments/init', {
        method: 'POST',
        body: JSON.stringify({ bookingId: booking.id }),
      });
      window.location.assign(res.url);
    } catch (err) {
      showToast((err as Error).message || 'Payment verification failed.', 'error');
    } finally {
      setPaying(false);
    }
  };

  const handleCancel = async () => {
    if (!booking) return;
    try {
      await apiRequest(`/api/bookings/${booking.id}/cancel`, { method: 'POST' });
      showToast('Booking cancelled.', 'success');
      setShowCancelModal(false);
      load();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!booking) return;
    setReviewSubmitting(true);
    try {
      const res = await apiRequest<{ review: Review }>('/api/reviews', {
        method: 'POST',
        body: JSON.stringify({ bookingId: booking.id, rating, comment }),
      });
      setReview(res.review);
      showToast('Thank you for submitting your verified review.', 'success');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (loading || !booking) {
    return (
      <DashboardShell portalLabel="Customer Workspace" title="Booking Details" navItems={NAV_ITEMS}>
        {loading ? <LoadingScreen /> : <EmptyState title="Booking not found" description="Return to your bookings list." />}
      </DashboardShell>
    );
  }

  const canPay = booking.status === 'completed' && booking.paymentStatus !== 'paid';

  return (
    <DashboardShell
      portalLabel="Customer Workspace"
      title={`Booking ${booking.bookingCode}`}
      subtitle={`${booking.packageName} · ${booking.businessName}`}
      navItems={NAV_ITEMS}
      headerAction={
        <button
          type="button"
          onClick={() => generateBookingPdf(booking, transaction)}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#CDD4CF] bg-white px-3.5 py-2 text-xs font-medium text-[#141917] hover:bg-[#F6F7F5] whitespace-nowrap"
        >
          <Download className="h-3.5 w-3.5" />
          Download PDF
        </button>
      }
    >
      <Link
        to="/dashboard/customer/bookings"
        className="mb-5 inline-flex items-center gap-1.5 text-xs font-medium text-[#434E49] hover:text-[#141917]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to My Bookings
      </Link>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-lg border border-[#E2E6E3] bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEF1EF] pb-4">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#141917]">{booking.packageName}</h2>
                <p className="text-xs text-[#5F6B66]">{booking.categoryName} · {booking.businessName}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <StatusLabel status={booking.status} />
                <PaymentLabel status={booking.paymentStatus} bookingStatus={booking.status} />
              </div>
            </div>

            <dl className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-[#5F6B66]">Event Type</dt>
                <dd className="mt-0.5 font-medium text-[#141917]">{booking.eventType}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#5F6B66]">Event Date</dt>
                <dd className="mt-0.5 font-medium text-[#141917]">{formatDate(booking.eventDate)}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#5F6B66]">Venue Location</dt>
                <dd className="mt-0.5 font-medium text-[#141917]">{booking.eventLocation}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#5F6B66]">Contact Phone</dt>
                <dd className="mt-0.5 font-mono-num text-[#141917]">{booking.customerPhone}</dd>
              </div>
            </dl>

            {booking.specialInstructions && (
              <div className="mt-4 border-t border-[#EEF1EF] pt-4 text-sm">
                <p className="text-xs text-[#5F6B66]">Special Instructions</p>
                <p className="mt-1 text-[#434E49]">{booking.specialInstructions}</p>
              </div>
            )}
          </div>

          <div className="rounded-lg border border-[#E2E6E3] bg-white p-6">
            <h3 className="font-display text-lg font-semibold text-[#141917]">Included Menu Snapshot</h3>
            <div className="mt-4 divide-y divide-[#EEF1EF]">
              {booking.menuSnapshot.map((item) => (
                <div key={item.id} className="py-3 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-[#141917]">{item.name}</p>
                    <p className="text-xs text-[#434E49]">{item.description}</p>
                  </div>
                  <span className="text-xs text-[#5F6B66] whitespace-nowrap">{item.category}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-[#E2E6E3] bg-white p-6">
            <h3 className="font-display text-lg font-semibold text-[#141917]">Event Timeline</h3>
            <ol className="mt-4 space-y-4">
              {booking.timeline.map((entry, idx) => (
                <li key={`${entry.timestamp}-${idx}`} className="flex items-start gap-3 text-sm">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F5132]" />
                  <div>
                    <p className="font-medium text-[#141917] capitalize">{entry.status.replace('_', ' ')}</p>
                    <p className="text-xs text-[#434E49]">{entry.note}</p>
                    <p className="mt-0.5 text-[11px] text-[#5F6B66]">
                      {new Date(entry.timestamp).toLocaleString()}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-lg border border-[#E2E6E3] bg-white p-6">
            <h3 className="font-display text-lg font-semibold text-[#141917]">Price Breakdown</h3>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-[#434E49]">
                <dt>Fixed Price Per Person</dt>
                <dd className="font-mono-num">{formatBDT(booking.pricePerPerson)}</dd>
              </div>
              <div className="flex justify-between text-[#434E49]">
                <dt>Guest Count</dt>
                <dd className="font-mono-num">{booking.guestCount}</dd>
              </div>
              <div className="flex justify-between border-t border-[#E2E6E3] pt-3 font-semibold text-[#141917]">
                <dt>Total Booking Amount</dt>
                <dd className="font-mono-num text-lg text-[#0F5132]">{formatBDT(booking.totalAmount)}</dd>
              </div>
            </dl>

            {booking.status === 'pending' && (
              <button
                type="button"
                onClick={() => setShowCancelModal(true)}
                className="mt-5 w-full rounded-md border border-[#B91C1C]/40 px-4 py-2.5 text-sm font-medium text-[#B91C1C] hover:bg-[#FDF2F2] transition-colors"
              >
                Cancel Pending Request
              </button>
            )}

            {canPay && (
              <div className="mt-6 border-t border-[#E2E6E3] pt-5 space-y-4">
                <div>
                  <p className="text-sm font-semibold text-[#141917]">Service completed — submit full payment</p>
                  <p className="mt-1 text-xs text-[#5F6B66]">
                    Amount is verified server-side. Duplicate payments are automatically blocked.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={paying}
                  onClick={() => void handlePay()}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#0F5132] px-4 py-3 text-sm font-medium text-white hover:bg-[#0A3C25] disabled:opacity-60"
                >
                  {paying ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
                  Pay {formatBDT(booking.totalAmount)}
                </button>
              </div>
            )}

            {transaction && (
              <div className="mt-6 rounded-md bg-[#ECF4F0] p-4 text-xs space-y-1.5">
                <p className="font-semibold text-[#0F5132]">Verified Payment Receipt</p>
                <p className="font-mono-num text-[#141917]">Txn ID: {transaction.transactionId}</p>
                <p className="text-[#434E49]">Method: {transaction.method}</p>
                <p className="text-[#434E49]">Gateway Ref: {transaction.gatewayReference}</p>
                <p className="font-mono-num font-semibold text-[#141917]">Paid: {formatBDT(transaction.amount)}</p>
              </div>
            )}
          </div>

          {booking.status === 'completed' && booking.paymentStatus === 'paid' && (
            <div className="rounded-lg border border-[#E2E6E3] bg-white p-6">
              <h3 className="font-display text-lg font-semibold text-[#141917]">
                {review ? 'Your Verified Review' : 'Leave a Review'}
              </h3>
              {review ? (
                <div className="mt-3">
                  <div className="flex gap-1 text-[#B45309]">
                    {Array.from({ length: review.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="mt-2 text-sm text-[#434E49]">{review.comment}</p>
                </div>
              ) : (
                <form onSubmit={handleReviewSubmit} className="mt-4 space-y-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#141917]">Rating</label>
                    <div className="flex gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          className="p-1"
                          aria-label={`Rate ${star} stars`}
                        >
                          <Star
                            className={`h-5 w-5 ${
                              star <= rating ? 'fill-[#B45309] text-[#B45309]' : 'text-[#CDD4CF]'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <textarea
                    rows={3}
                    required
                    minLength={10}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share how the food quality, punctuality, and service went..."
                    className="w-full rounded-md border border-[#CDD4CF] px-3 py-2 text-sm focus:border-[#0F5132] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={reviewSubmitting}
                    className="inline-flex items-center gap-2 rounded-md bg-[#0F5132] px-4 py-2 text-xs font-medium text-white hover:bg-[#0A3C25]"
                  >
                    {reviewSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    Submit Review
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        open={showCancelModal}
        title="Cancel this booking request?"
        description="This pending request will be cancelled immediately."
        confirmLabel="Cancel Booking"
        destructive
        onConfirm={() => void handleCancel()}
        onClose={() => setShowCancelModal(false)}
      />
    </DashboardShell>
  );
}

function CustomerWishlistView() {
  const [items, setItems] = useState<CateringPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const { toggleWishlist } = useAuth();
  const { showToast } = useToast();

  const load = useCallback(() => {
    setLoading(true);
    apiRequest<{ items: CateringPackage[] }>('/api/wishlist')
      .then((res) => setItems(res.items))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <DashboardShell
      portalLabel="Customer Workspace"
      title="Saved Wishlist"
      subtitle="Packages you saved for upcoming events."
      navItems={NAV_ITEMS}
    >
      {loading ? (
        <LoadingScreen />
      ) : items.length === 0 ? (
        <EmptyState
          title="Your wishlist is empty"
          description="Tap the heart icon on any catering package to save it for later comparison."
          action={
            <Link to="/packages" className="rounded-md bg-[#0F5132] px-4 py-2 text-sm font-medium text-white">
              Browse Packages
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {items.map((pkg) => (
            <div key={pkg.id} className="flex flex-col overflow-hidden rounded-lg border border-[#E2E6E3] bg-white">
              <div className="aspect-[4/3] w-full overflow-hidden">
                <SafeImage src={pkg.imageUrl} alt={pkg.name} className="h-full w-full object-cover" />
              </div>
              <div className="flex flex-1 flex-col p-4">
                <p className="text-xs text-[#5F6B66]">{pkg.categoryName}</p>
                <h3 className="mt-1 font-display text-base font-semibold text-[#141917]">{pkg.name}</h3>
                <p className="mt-1 font-mono-num text-sm font-semibold text-[#0F5132]">
                  {formatBDT(pkg.pricePerPerson)} / person
                </p>
                <div className="mt-4 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await toggleWishlist(pkg.id);
                      showToast('Removed from wishlist.', 'info');
                      load();
                    }}
                    className="text-xs font-medium text-[#B91C1C] hover:underline"
                  >
                    Remove
                  </button>
                  <Link
                    to={`/packages/${pkg.id}`}
                    className="rounded-md bg-[#0F5132] px-3 py-1.5 text-xs font-medium text-white"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}

function CustomerProfileView() {
  const { user, setUser } = useAuth();
  const { showToast } = useToast();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiRequest<{ user: User }>('/api/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({ name, phone, address, avatarUrl }),
      });
      setUser(res.user);
      showToast('Profile updated successfully.', 'success');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell
      portalLabel="Customer Workspace"
      title="Profile Management"
      subtitle="Update your contact information for catering bookings."
      navItems={NAV_ITEMS}
    >
      <form
        onSubmit={handleSave}
        className="max-w-xl rounded-lg border border-[#E2E6E3] bg-white p-6 space-y-4"
      >
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#141917]">Full Name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-md border border-[#CDD4CF] px-3 py-2 text-sm focus:border-[#0F5132] focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#141917]">Email (read-only)</label>
          <input
            type="email"
            disabled
            value={user?.email || ''}
            className="w-full rounded-md border border-[#E2E6E3] bg-[#F6F7F5] px-3 py-2 text-sm text-[#5F6B66]"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#141917]">Phone Number</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-md border border-[#CDD4CF] px-3 py-2 text-sm focus:border-[#0F5132] focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#141917]">Address</label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full rounded-md border border-[#CDD4CF] px-3 py-2 text-sm focus:border-[#0F5132] focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#141917]">Profile Image URL (optional)</label>
          <input
            type="url"
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="https://..."
            className="w-full rounded-md border border-[#CDD4CF] px-3 py-2 text-sm focus:border-[#0F5132] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-md bg-[#0F5132] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0A3C25]"
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          Save Profile
        </button>
      </form>
    </DashboardShell>
  );
}
