import { useEffect, useState, useCallback } from 'react';
import { Search, SlidersHorizontal, Heart, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link, useRouter } from '../lib/router.tsx';
import { apiRequest, formatBDT } from '../lib/api.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { useToast } from '../context/ToastContext.tsx';
import { SafeImage, SkeletonCard, EmptyState } from '../components/ui/Primitives.tsx';
import type { CateringCategory, CateringPackage, PaginatedResponse } from '../../shared/types.ts';

export function PackagesPage() {
  const { search: urlSearch, navigate } = useRouter();
  const { user, wishlistIds, toggleWishlist } = useAuth();
  const { showToast } = useToast();

  const initialParams = new URLSearchParams(urlSearch);
  const [searchTerm, setSearchTerm] = useState(initialParams.get('search') || '');
  const [category, setCategory] = useState(initialParams.get('category') || 'all');
  const [minPrice, setMinPrice] = useState(initialParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(initialParams.get('maxPrice') || '');
  const [sort, setSort] = useState(initialParams.get('sort') || 'featured');
  const [page, setPage] = useState(Number(initialParams.get('page')) || 1);

  const [categories, setCategories] = useState<CateringCategory[]>([]);
  const [result, setResult] = useState<PaginatedResponse<CateringPackage> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<{ items: CateringCategory[] }>('/api/categories')
      .then((res) => setCategories(res.items))
      .catch(() => {});
  }, []);

  const fetchPackages = useCallback(async () => {
    setLoading(true);
    setError(null);
    const qs = new URLSearchParams();
    if (searchTerm.trim()) qs.set('search', searchTerm.trim());
    if (category && category !== 'all') qs.set('category', category);
    if (minPrice.trim()) qs.set('minPrice', minPrice.trim());
    if (maxPrice.trim()) qs.set('maxPrice', maxPrice.trim());
    if (sort) qs.set('sort', sort);
    qs.set('page', String(page));
    qs.set('limit', '6');

    try {
      const res = await apiRequest<PaginatedResponse<CateringPackage>>(`/api/packages?${qs.toString()}`);
      setResult(res);
    } catch (err) {
      setError((err as Error).message || 'Could not load packages.');
    } finally {
      setLoading(false);
    }
  }, [searchTerm, category, minPrice, maxPrice, sort, page]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchPackages();
    }, 180);
    return () => window.clearTimeout(timer);
  }, [fetchPackages]);

  const handleClearFilters = () => {
    setSearchTerm('');
    setCategory('all');
    setMinPrice('');
    setMaxPrice('');
    setSort('featured');
    setPage(1);
    navigate('/packages', { replace: true });
  };

  const hasActiveFilters =
    Boolean(searchTerm.trim()) ||
    category !== 'all' ||
    Boolean(minPrice.trim()) ||
    Boolean(maxPrice.trim()) ||
    sort !== 'featured';

  const handleToggleSave = async (pkgId: string) => {
    if (!user) {
      showToast('Please log in to save packages to your wishlist.', 'info');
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
      <div className="border-b border-[#E2E6E3] bg-[#F6F7F5]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#141917] sm:text-4xl">
            All Catering Packages
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#434E49]">
            Search, filter by category or price per person, and sort directly against our backend catalog. Every package includes full menu transparency.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Filter Bar */}
        <div className="rounded-lg border border-[#E2E6E3] bg-white p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="relative md:col-span-4">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5F6B66]" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                placeholder="Search package, dish, or kitchen..."
                aria-label="Search catering packages"
                className="w-full rounded-md border border-[#CDD4CF] py-2.5 pl-9 pr-3 text-sm text-[#141917] placeholder:text-[#7E8984] focus:border-[#0F5132] focus:outline-none"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by category"
                className="w-full rounded-md border border-[#CDD4CF] bg-white px-3 py-2.5 text-sm text-[#141917] focus:border-[#0F5132] focus:outline-none"
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2 md:col-span-3">
              <input
                type="number"
                min={0}
                value={minPrice}
                onChange={(e) => {
                  setMinPrice(e.target.value);
                  setPage(1);
                }}
                placeholder="Min BDT"
                aria-label="Minimum price per person"
                className="w-full rounded-md border border-[#CDD4CF] px-3 py-2.5 text-sm font-mono-num text-[#141917] placeholder:font-sans placeholder:text-[#7E8984] focus:border-[#0F5132] focus:outline-none"
              />
              <input
                type="number"
                min={0}
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  setPage(1);
                }}
                placeholder="Max BDT"
                aria-label="Maximum price per person"
                className="w-full rounded-md border border-[#CDD4CF] px-3 py-2.5 text-sm font-mono-num text-[#141917] placeholder:font-sans placeholder:text-[#7E8984] focus:border-[#0F5132] focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                aria-label="Sort packages"
                className="w-full rounded-md border border-[#CDD4CF] bg-white px-3 py-2.5 text-sm text-[#141917] focus:border-[#0F5132] focus:outline-none"
              >
                <option value="featured">Featured</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="newest">Newest</option>
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#EEF1EF] pt-3 text-xs text-[#5F6B66]">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span className="tabular-nums">
                {result ? `${result.total} package${result.total === 1 ? '' : 's'} available` : 'Loading catalog...'}
              </span>
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex items-center gap-1 font-medium text-[#0F5132] hover:underline"
              >
                <X className="h-3.5 w-3.5" />
                Clear all filters
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="mt-6 rounded-lg border border-[#B91C1C]/30 bg-[#FDF2F2] p-4 text-sm text-[#B91C1C]">
            {error}
          </div>
        )}

        {/* Package Grid */}
        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : result && result.items.length > 0 ? (
          <>
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {result.items.map((pkg) => {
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
                        aria-label={isSaved ? 'Remove from wishlist' : 'Save package'}
                        className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[#141917] shadow-sm hover:text-[#B91C1C] transition-colors"
                      >
                        <Heart className={`h-4 w-4 ${isSaved ? 'fill-[#B91C1C] text-[#B91C1C]' : ''}`} />
                      </button>
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-xs text-[#5F6B66]">
                        {pkg.categoryName} <span aria-hidden="true">·</span> Min {pkg.minGuests} guests
                      </p>
                      <h2 className="mt-1.5 font-display text-lg font-semibold leading-snug text-[#141917]">
                        {pkg.name}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-[#434E49] line-clamp-2">
                        {pkg.description}
                      </p>
                      <p className="mt-3 text-xs text-[#5F6B66]">
                        {pkg.businessName} <span aria-hidden="true">·</span> {pkg.menuItems.length} menu items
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
                          className="rounded-md bg-[#0F5132] px-4 py-2 text-xs font-medium text-white hover:bg-[#0A3C25] transition-colors whitespace-nowrap"
                        >
                          View Details
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Pagination */}
            {result.totalPages > 1 && (
              <div className="mt-10 flex items-center justify-between border-t border-[#E2E6E3] pt-6">
                <p className="text-xs text-[#5F6B66] tabular-nums">
                  Page {result.page} of {result.totalPages}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={result.page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 rounded-md border border-[#CDD4CF] px-3 py-2 text-xs font-medium text-[#141917] hover:bg-[#F6F7F5] disabled:opacity-40 transition-colors"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={result.page >= result.totalPages}
                    onClick={() => setPage((p) => Math.min(result.totalPages, p + 1))}
                    className="inline-flex items-center gap-1 rounded-md border border-[#CDD4CF] px-3 py-2 text-xs font-medium text-[#141917] hover:bg-[#F6F7F5] disabled:opacity-40 transition-colors"
                  >
                    Next
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="mt-8">
            <EmptyState
              title="No matching catering packages"
              description="Try widening your price range, clearing the search query, or switching to another category."
              action={
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="rounded-md bg-[#0F5132] px-4 py-2 text-sm font-medium text-white hover:bg-[#0A3C25]"
                >
                  Reset Filters
                </button>
              }
            />
          </div>
        )}
      </div>
    </div>
  );
}
