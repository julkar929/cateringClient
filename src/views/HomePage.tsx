import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Star, Heart, ShieldCheck, Layers, ReceiptText, CalendarCheck, Lock, MessageSquare } from 'lucide-react';
import { Link, useRouter } from '../lib/router.tsx';
import { apiRequest, formatBDT } from '../lib/api.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { useToast } from '../context/ToastContext.tsx';
import { SafeImage, SkeletonCard, EmptyState } from '../components/ui/Primitives.tsx';
import type { CateringCategory, CateringPackage, Review } from '../../shared/types.ts';

interface HomePayload {
  heroImage: string;
  featuredPackages: CateringPackage[];
  categories: CateringCategory[];
  reviews: Review[];
  stats: {
    publishedPackages: number;
    verifiedPartners: number;
    completedEvents: number;
    totalGuestsServed: number;
  };
}

const STEPS = [
  {
    num: '01.',
    title: 'Explore catering packages',
    description: 'Browse verified menus by event category, guest minimum, and fixed per-person rate in BDT.',
  },
  {
    num: '02.',
    title: 'Submit event requirements',
    description: 'Select your date, venue, expected guest count, and dietary notes. Your exact total is computed automatically.',
  },
  {
    num: '03.',
    title: 'Confirm your booking',
    description: 'The catering partner reviews availability and accepts your request with zero upfront deposit required.',
  },
  {
    num: '04.',
    title: 'Pay after completion',
    description: 'Track preparation through live event service, then pay the full verified amount once service concludes.',
  },
];

const BENEFITS = [
  {
    icon: ShieldCheck,
    title: 'Verified Catering Partners',
    description: 'Every catering kitchen on CaterPro is authorized by platform administrators before publishing menus.',
    wide: true,
  },
  {
    icon: ReceiptText,
    title: 'Transparent Fixed Pricing',
    description: 'No back-and-forth price negotiation. Per-person rates and included dishes are published upfront.',
    wide: false,
  },
  {
    icon: Layers,
    title: 'Complete Embedded Menus',
    description: 'Inspect every appetizer, main course, side, dessert, and beverage included before booking.',
    wide: false,
  },
  {
    icon: CalendarCheck,
    title: 'Live Event Tracking',
    description: 'Follow clear milestones from confirmation and kitchen preparation to service delivery.',
    wide: false,
  },
  {
    icon: Lock,
    title: 'Pay After Service Completion',
    description: 'Payment unlocks only once the catering manager marks your event Completed, backed by server verification.',
    wide: true,
  },
];

export function HomePage() {
  const [data, setData] = useState<HomePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user, wishlistIds, toggleWishlist } = useAuth();
  const { showToast } = useToast();
  const { navigate } = useRouter();

  useEffect(() => {
    apiRequest<HomePayload>('/api/home')
      .then((res) => setData(res))
      .catch((err) => setError((err as Error).message || 'Could not load catering packages.'))
      .finally(() => setLoading(false));
  }, []);

  const handleToggleSave = async (pkgId: string) => {
    if (!user) {
      showToast('Please log in to save favorite packages.', 'info');
      navigate('/login');
      return;
    }
    try {
      const saved = await toggleWishlist(pkgId);
      showToast(saved ? 'Saved to your wishlist.' : 'Removed from wishlist.', 'success');
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  return (
    <div className="bg-white">
      {/* Hero Section: balanced 2-column split + 4-column metric bar below */}
      <section className="border-b border-[#E2E6E3] bg-[#F6F7F5]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="flex flex-col justify-center lg:col-span-6"
            >
              <p className="text-xs font-medium text-[#0F5132]">
                Verified Catering Marketplace · Fixed Per-Person Pricing
              </p>
              <h1 className="mt-3 font-display text-[clamp(2.25rem,4vw,3.75rem)] font-semibold leading-[1.08] tracking-tight text-[#141917]">
                Book catering with clear menus and pay after service.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#434E49]">
                Compare curated wedding, corporate, birthday, and outdoor catering packages in one organized platform. Every dish and price per guest is published upfront—zero guesswork, zero advance deposit.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/packages"
                  className="inline-flex items-center gap-2 rounded-md bg-[#0F5132] px-5 py-3 text-sm font-medium text-white hover:bg-[#0A3C25] transition-colors whitespace-nowrap"
                >
                  Explore Catering Services
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/contact?topic=partner"
                  className="inline-flex items-center gap-2 rounded-md border border-[#CDD4CF] bg-white px-5 py-3 text-sm font-medium text-[#141917] hover:bg-[#EEF1EF] transition-colors whitespace-nowrap"
                >
                  Become a Catering Partner
                </Link>
              </div>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('caterpro:open-assistant'))}
                className="mt-5 inline-flex w-fit items-center gap-2 text-xs font-medium text-[#0F5132] hover:underline"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                Need a budget match? Ask CaterPro Assistant
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="lg:col-span-6 overflow-hidden rounded-lg border border-[#E2E6E3] bg-white"
            >
              <SafeImage
                src={data?.heroImage || '/src/assets/images/hero_catering_banquet_1798657804394.jpg'}
                alt="Sunlit pavilion banquet table prepared by verified catering partners"
                className="h-64 w-full object-cover sm:h-80 lg:h-full lg:min-h-[420px]"
              />
            </motion.div>
          </div>

          {/* 4-column metric bar cleanly below hero split */}
          <div className="mt-10 grid grid-cols-2 gap-6 border-t border-[#E2E6E3] pt-8 md:grid-cols-4">
            <div>
              <p className="font-mono-num text-2xl font-semibold text-[#141917]">
                {data ? data.stats.publishedPackages : '—'}
              </p>
              <p className="mt-1 text-xs text-[#5F6B66]">Published catering packages</p>
            </div>
            <div>
              <p className="font-mono-num text-2xl font-semibold text-[#141917]">
                {data ? data.stats.verifiedPartners : '—'}
              </p>
              <p className="mt-1 text-xs text-[#5F6B66]">Verified catering kitchens</p>
            </div>
            <div>
              <p className="font-mono-num text-2xl font-semibold text-[#141917]">
                {data ? `${data.stats.totalGuestsServed.toLocaleString('en-US')}+` : '—'}
              </p>
              <p className="mt-1 text-xs text-[#5F6B66]">Guests served via platform</p>
            </div>
            <div>
              <p className="font-mono-num text-2xl font-semibold text-[#141917]">0 BDT</p>
              <p className="mt-1 text-xs text-[#5F6B66]">Upfront deposit required</p>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Catering Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[#141917] sm:text-3xl">
              Popular Catering Categories
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#434E49]">
              Filter directly into menus designed for ceremonies, workplace summits, birthdays, and private gatherings.
            </p>
          </div>
          <Link
            to="/packages"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F5132] hover:underline whitespace-nowrap"
          >
            View all services
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {(data?.categories || []).map((cat) => (
            <Link
              key={cat.id}
              to={`/packages?category=${encodeURIComponent(cat.id)}`}
              className="group flex h-full flex-col overflow-hidden rounded-lg border border-[#E2E6E3] bg-white hover:border-[#0F5132]/40 transition-colors"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#F6F7F5]">
                <SafeImage
                  src={cat.imageUrl}
                  alt={cat.name}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h3 className="font-display text-base font-semibold text-[#141917] group-hover:text-[#0F5132] transition-colors">
                  {cat.name}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5F6B66] line-clamp-2">
                  {cat.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Catering Packages (Dynamic) */}
      <section className="border-y border-[#E2E6E3] bg-[#F6F7F5]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight text-[#141917] sm:text-3xl">
                Featured Catering Packages
              </h2>
              <p className="mt-2 max-w-xl text-sm text-[#434E49]">
                Loaded live from verified catering partners with fixed per-person rates and complete dish lists.
              </p>
            </div>
            <Link
              to="/packages"
              className="inline-flex items-center gap-2 rounded-md border border-[#CDD4CF] bg-white px-4 py-2 text-sm font-medium text-[#141917] hover:bg-[#EEF1EF] transition-colors whitespace-nowrap"
            >
              Browse All Packages
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {error && (
            <div className="mt-8 rounded-lg border border-[#B91C1C]/30 bg-[#FDF2F2] p-5 text-sm text-[#B91C1C]">
              {error}
            </div>
          )}

          {loading ? (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2, 3, 4, 5].map((n) => (
                <SkeletonCard key={n} />
              ))}
            </div>
          ) : data && data.featuredPackages.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {data.featuredPackages.map((pkg) => {
                const isSaved = wishlistIds.includes(pkg.id);
                return (
                  <article
                    key={pkg.id}
                    className="group flex h-full flex-col overflow-hidden rounded-lg border border-[#E2E6E3] bg-white hover:border-[#0F5132]/35 transition-colors"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EEF1EF]">
                      <SafeImage
                        src={pkg.imageUrl}
                        alt={pkg.name}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <button
                        type="button"
                        onClick={() => void handleToggleSave(pkg.id)}
                        aria-label={isSaved ? 'Remove from wishlist' : 'Save package to wishlist'}
                        className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[#141917] shadow-sm hover:text-[#B91C1C] transition-colors"
                      >
                        <Heart
                          className={`h-4 w-4 ${isSaved ? 'fill-[#B91C1C] text-[#B91C1C]' : ''}`}
                        />
                      </button>
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-xs text-[#5F6B66]">
                        {pkg.categoryName} <span aria-hidden="true">·</span> Min {pkg.minGuests} guests
                      </p>
                      <h3 className="mt-1.5 font-display text-lg font-semibold leading-snug text-[#141917]">
                        {pkg.name}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#434E49] line-clamp-2">
                        {pkg.description}
                      </p>

                      <div className="mt-auto pt-5 flex items-end justify-between gap-4 border-t border-[#EEF1EF]">
                        <div>
                          <p className="font-mono-num text-lg font-semibold text-[#141917]">
                            {formatBDT(pkg.pricePerPerson)}
                          </p>
                          <p className="text-[11px] text-[#5F6B66]">per person</p>
                        </div>
                        <Link
                          to={`/packages/${pkg.id}`}
                          className="inline-flex items-center gap-1.5 rounded-md bg-[#0F5132] px-4 py-2 text-xs font-medium text-white hover:bg-[#0A3C25] transition-colors whitespace-nowrap"
                        >
                          View Details
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mt-8">
              <EmptyState
                title="No featured packages yet"
                description="Verified catering partners will publish upcoming menus here shortly."
              />
            </div>
          )}
        </div>
      </section>

      {/* How CaterPro Works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-[#141917] sm:text-3xl">
            How CaterPro Works
          </h2>
          <p className="mt-2 text-sm text-[#434E49]">
            One straightforward workflow from initial menu comparison to verified post-event payment.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 border-t border-[#E2E6E3] pt-8 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step) => (
            <div key={step.num} className="flex flex-col">
              <span className="font-mono-num text-sm font-medium text-[#0F5132]">{step.num}</span>
              <h3 className="mt-2 font-display text-lg font-semibold text-[#141917]">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#434E49]">{step.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Why Choose CaterPro (Asymmetric editorial grid) */}
      <section className="border-y border-[#E2E6E3] bg-[#F6F7F5]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[#141917] sm:text-3xl">
              Why Event Hosts Choose CaterPro
            </h2>
            <p className="mt-2 text-sm text-[#434E49]">
              Built to remove fragmented phone calls, hidden fees, and risky advance transfers.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {BENEFITS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className={`flex flex-col rounded-lg border border-[#E2E6E3] bg-white p-6 ${
                    item.wide ? 'md:col-span-2' : 'md:col-span-1'
                  }`}
                >
                  <Icon className="h-5 w-5 text-[#0F5132]" />
                  <h3 className="mt-4 font-display text-lg font-semibold text-[#141917]">{item.title}</h3>
                  <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#434E49]">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Customer Testimonials */}
      {data && data.reviews.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[#141917] sm:text-3xl">
              Verified Host Reviews
            </h2>
            <p className="mt-2 text-sm text-[#434E49]">
              Feedback submitted only after completed events and server-verified payment.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {data.reviews.slice(0, 4).map((review) => (
              <figure
                key={review.id}
                className="flex h-full flex-col justify-between rounded-lg border border-[#E2E6E3] bg-white p-6"
              >
                <div>
                  <div className="flex items-center gap-1 text-[#B45309]" aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <blockquote className="mt-4 text-sm leading-relaxed text-[#141917]">
                    “{review.comment}”
                  </blockquote>
                </div>
                <figcaption className="mt-6 border-t border-[#EEF1EF] pt-4 text-xs text-[#5F6B66]">
                  <span className="font-semibold text-[#141917]">{review.customerName}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{review.eventType}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{review.packageName}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* Become a Catering Partner CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-20">
        <div className="rounded-xl bg-[#141917] px-6 py-12 text-white sm:px-10 sm:py-14 lg:flex lg:items-center lg:justify-between lg:gap-10">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              Run a catering kitchen or banquet business?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#B6C0BC]">
              Publish fixed-price menus, review event requests in one dashboard, track kitchen preparation milestones, and receive verified payouts after every completed event.
            </p>
          </div>
          <div className="mt-6 flex shrink-0 flex-wrap items-center gap-3 lg:mt-0">
            <Link
              to="/contact?topic=partner"
              className="rounded-md bg-[#0F5132] px-5 py-3 text-sm font-medium text-white hover:bg-[#146C43] transition-colors whitespace-nowrap"
            >
              Request Partner Onboarding
            </Link>
            <Link
              to="/about"
              className="rounded-md border border-white/20 px-5 py-3 text-sm font-medium text-white hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              Learn More
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
