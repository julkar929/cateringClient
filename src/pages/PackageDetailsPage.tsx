import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, Heart, Loader2, MapPin, Phone, Star, CheckCircle2, ShieldCheck } from 'lucide-react';
import { Link, useRouter } from '../lib/router.tsx';
import { apiRequest, formatBDT, formatDate } from '../lib/api.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { useToast } from '../context/ToastContext.tsx';
import { SafeImage, LoadingScreen, EmptyState } from '../components/ui/Primitives.tsx';
import type { Booking, CateringPackage, Review } from '../../shared/types.ts';

interface PackageDetailPayload {
  package: CateringPackage;
  reviews: Review[];
  partner: {
    businessName: string;
    managerName: string;
    description: string;
    address: string;
    phone: string;
  } | null;
}

export function PackageDetailsPage({ id }: { id: string }) {
  const [data, setData] = useState<PackageDetailPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [guestCount, setGuestCount] = useState(50);
  const [eventType, setEventType] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventLocation, setEventLocation] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { user, wishlistIds, toggleWishlist } = useAuth();
  const { showToast } = useToast();
  const { navigate } = useRouter();

  useEffect(() => {
    setLoading(true);
    setError(null);
    apiRequest<PackageDetailPayload>(`/api/packages/${encodeURIComponent(id)}`)
      .then((res) => {
        setData(res);
        setGuestCount(res.package.minGuests);
        setEventType(res.package.categoryName.replace(' Catering', ''));
        if (user?.phone) setCustomerPhone(user.phone);
      })
      .catch((err) => setError((err as Error).message || 'Package not found.'))
      .finally(() => setLoading(false));
  }, [id, user?.phone]);

  if (loading) return <LoadingScreen label="Loading package menu and pricing..." />;
  if (error || !data) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <EmptyState
          title="Catering package not found"
          description={error || 'This package may have been unpublished by its catering partner.'}
          action={
            <Link
              to="/packages"
              className="rounded-md bg-[#0F5132] px-4 py-2 text-sm font-medium text-white"
            >
              Browse All Packages
            </Link>
          }
        />
      </div>
    );
  }

  const { package: pkg, reviews, partner } = data;
  const isSaved = wishlistIds.includes(pkg.id);
  const estimatedTotal = pkg.pricePerPerson * Math.max(0, guestCount || 0);
  const minDate = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  const groupedMenu = pkg.menuItems.reduce<Record<string, typeof pkg.menuItems>>((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});

  const handleToggleSave = async () => {
    if (!user) {
      showToast('Please log in to save packages.', 'info');
      navigate('/login');
      return;
    }
    try {
      const saved = await toggleWishlist(pkg.id);
      showToast(saved ? 'Saved to your wishlist.' : 'Removed from wishlist.', 'success');
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleBookingSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      showToast('Please log in as a customer to submit a booking request.', 'info');
      navigate('/login');
      return;
    }
    if (user.role !== 'customer') {
      showToast('Only customer accounts can submit catering booking requests.', 'error');
      return;
    }
    if (guestCount < pkg.minGuests) {
      showToast(`Minimum guest requirement is ${pkg.minGuests}.`, 'error');
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiRequest<{ booking: Booking }>('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({
          packageId: pkg.id,
          guestCount,
          eventType,
          eventDate,
          eventLocation,
          customerPhone,
          specialInstructions,
        }),
      });
      showToast(`Booking ${res.booking.bookingCode} submitted for review.`, 'success');
      navigate(`/dashboard/customer/bookings/${res.booking.id}`);
    } catch (err) {
      showToast((err as Error).message || 'Could not submit booking request.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <Link
          to="/packages"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#434E49] hover:text-[#141917] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Catering Packages
        </Link>

        <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Main Column */}
          <div className="lg:col-span-7 space-y-10">
            <div className="overflow-hidden rounded-lg border border-[#E2E6E3] bg-[#F6F7F5]">
              <SafeImage
                src={pkg.imageUrl}
                alt={pkg.name}
                className="aspect-[16/10] w-full object-cover"
              />
            </div>

            <div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-[#5F6B66]">
                    {pkg.categoryName} <span aria-hidden="true">·</span> Minimum {pkg.minGuests} guests
                  </p>
                  <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#141917] sm:text-4xl">
                    {pkg.name}
                  </h1>
                </div>
                <button
                  type="button"
                  onClick={() => void handleToggleSave()}
                  aria-label={isSaved ? 'Remove from wishlist' : 'Save package'}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#E2E6E3] hover:bg-[#F6F7F5] transition-colors"
                >
                  <Heart className={`h-4.5 w-4.5 ${isSaved ? 'fill-[#B91C1C] text-[#B91C1C]' : 'text-[#434E49]'}`} />
                </button>
              </div>
              <p className="mt-4 text-base leading-relaxed text-[#434E49]">{pkg.description}</p>
            </div>

            {/* Included Menu Items */}
            <section className="border-t border-[#E2E6E3] pt-8">
              <h2 className="font-display text-2xl font-semibold text-[#141917]">
                Included Menu ({pkg.menuItems.length} Dishes)
              </h2>
              <p className="mt-1 text-sm text-[#5F6B66]">
                Every item below is included inside the fixed per-person rate.
              </p>

              <div className="mt-6 space-y-8">
                {Object.entries(groupedMenu).map(([course, items]) => (
                  <div key={course}>
                    <h3 className="font-sans text-xs font-semibold tracking-wide text-[#0F5132] uppercase border-b border-[#E2E6E3] pb-2">
                      {course}
                    </h3>
                    <div className="mt-3 divide-y divide-[#EEF1EF]">
                      {items.map((item) => (
                        <div key={item.id} className="flex items-start justify-between gap-4 py-3.5">
                          <div>
                            <p className="text-sm font-semibold text-[#141917]">{item.name}</p>
                            <p className="mt-0.5 text-sm text-[#434E49]">{item.description}</p>
                          </div>
                          {item.imageUrl && (
                            <SafeImage
                              src={item.imageUrl}
                              alt={item.name}
                              className="h-14 w-16 shrink-0 rounded object-cover border border-[#E2E6E3]"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Additional Info & Partner */}
            {pkg.additionalInfo && (
              <section className="border-t border-[#E2E6E3] pt-8">
                <h2 className="font-display text-xl font-semibold text-[#141917]">Service Notes</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#434E49]">{pkg.additionalInfo}</p>
              </section>
            )}

            {partner && (
              <section className="rounded-lg border border-[#E2E6E3] bg-[#F6F7F5] p-6">
                <div className="flex items-center gap-2 text-xs font-medium text-[#0F5132]">
                  <ShieldCheck className="h-4 w-4" />
                  Verified Catering Partner
                </div>
                <h3 className="mt-2 font-display text-xl font-semibold text-[#141917]">
                  {partner.businessName}
                </h3>
                <p className="mt-1 text-xs text-[#5F6B66]">Managed by {partner.managerName}</p>
                <p className="mt-3 text-sm leading-relaxed text-[#434E49]">{partner.description}</p>
                <div className="mt-4 flex flex-wrap gap-5 text-xs text-[#434E49]">
                  {partner.address && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#5F6B66]" />
                      {partner.address}
                    </span>
                  )}
                  {partner.phone && (
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Phone className="h-3.5 w-3.5 text-[#5F6B66]" />
                      {partner.phone}
                    </span>
                  )}
                </div>
              </section>
            )}

            {/* Package Reviews */}
            {reviews.length > 0 && (
              <section className="border-t border-[#E2E6E3] pt-8">
                <h2 className="font-display text-xl font-semibold text-[#141917]">
                  Verified Reviews ({reviews.length})
                </h2>
                <div className="mt-4 space-y-4">
                  {reviews.map((rev) => (
                    <div key={rev.id} className="rounded-lg border border-[#E2E6E3] p-5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1 text-[#B45309]">
                          {Array.from({ length: rev.rating }).map((_, i) => (
                            <Star key={i} className="h-3.5 w-3.5 fill-current" />
                          ))}
                        </div>
                        <span className="text-xs text-[#5F6B66]">{formatDate(rev.createdAt)}</span>
                      </div>
                      <p className="mt-2.5 text-sm text-[#141917]">{rev.comment}</p>
                      <p className="mt-2 text-xs text-[#5F6B66]">
                        {rev.customerName} <span aria-hidden="true">·</span> {rev.eventType}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Sticky Booking Card */}
          <aside className="lg:col-span-5">
            <div className="sticky top-24 rounded-lg border border-[#E2E6E3] bg-white p-6 shadow-sm">
              <div className="flex items-baseline justify-between border-b border-[#E2E6E3] pb-4">
                <div>
                  <span className="font-mono-num text-2xl font-semibold text-[#141917]">
                    {formatBDT(pkg.pricePerPerson)}
                  </span>
                  <span className="ml-1.5 text-xs text-[#5F6B66]">fixed per person</span>
                </div>
                <span className="text-xs text-[#5F6B66] tabular-nums">Min {pkg.minGuests}</span>
              </div>

              <form onSubmit={handleBookingSubmit} className="mt-5 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#141917]">
                      Expected Guests
                    </label>
                    <input
                      type="number"
                      required
                      min={pkg.minGuests}
                      max={5000}
                      value={guestCount}
                      onChange={(e) => setGuestCount(Number(e.target.value))}
                      className="w-full rounded-md border border-[#CDD4CF] px-3 py-2 text-sm font-mono-num text-[#141917] focus:border-[#0F5132] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#141917]">
                      Event Date
                    </label>
                    <input
                      type="date"
                      required
                      min={minDate}
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="w-full rounded-md border border-[#CDD4CF] px-3 py-2 text-sm text-[#141917] focus:border-[#0F5132] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#141917]">
                      Event Type
                    </label>
                    <input
                      type="text"
                      required
                      value={eventType}
                      onChange={(e) => setEventType(e.target.value)}
                      placeholder="e.g., Wedding Reception"
                      className="w-full rounded-md border border-[#CDD4CF] px-3 py-2 text-sm text-[#141917] focus:border-[#0F5132] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#141917]">
                      Contact Phone
                    </label>
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+880 17XX-XXXXXX"
                      className="w-full rounded-md border border-[#CDD4CF] px-3 py-2 text-sm text-[#141917] focus:border-[#0F5132] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#141917]">
                    Event Venue / Address
                  </label>
                  <input
                    type="text"
                    required
                    value={eventLocation}
                    onChange={(e) => setEventLocation(e.target.value)}
                    placeholder="Hall name, street, and city area"
                    className="w-full rounded-md border border-[#CDD4CF] px-3 py-2 text-sm text-[#141917] focus:border-[#0F5132] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#141917]">
                    Special Requirements (optional)
                  </label>
                  <textarea
                    rows={3}
                    value={specialInstructions}
                    onChange={(e) => setSpecialInstructions(e.target.value)}
                    placeholder="Allergies, vegetarian table notes, setup timing..."
                    className="w-full rounded-md border border-[#CDD4CF] px-3 py-2 text-sm text-[#141917] focus:border-[#0F5132] focus:outline-none"
                  />
                </div>

                <div className="rounded-md bg-[#F6F7F5] p-4 space-y-2 text-sm">
                  <div className="flex justify-between text-[#434E49]">
                    <span>
                      {formatBDT(pkg.pricePerPerson)} × {Math.max(0, guestCount || 0)} guests
                    </span>
                    <span className="font-mono-num">{formatBDT(estimatedTotal)}</span>
                  </div>
                  <div className="flex justify-between border-t border-[#E2E6E3] pt-2 font-semibold text-[#141917]">
                    <span>Estimated Total</span>
                    <span className="font-mono-num text-[#0F5132]">{formatBDT(estimatedTotal)}</span>
                  </div>
                  <p className="text-[11px] text-[#5F6B66]">
                    Final amount is recalculated and locked on the server when submitted.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#0F5132] px-5 py-3 text-sm font-medium text-white hover:bg-[#0A3C25] disabled:opacity-60 transition-colors"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {user ? 'Book This Package' : 'Login to Book This Package'}
                </button>

                <div className="flex items-start gap-2 pt-1 text-xs text-[#5F6B66]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F5132]" />
                  <span>No payment due today. Full payment unlocks only after your event is marked Completed.</span>
                </div>
              </form>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
