import type { Metadata } from 'next';
import Link from 'next/link';
import { ProductCard } from '@/components/ProductCard';
import { ShopFilters } from '@/components/ShopFilters';
import {
  getUserWishlistIds,
  listActiveCategories,
  searchMarketplaceProducts,
  type ProductCondition,
  type ProductSort,
  type SellerTypeFilter,
} from '@/lib/api/marketplace';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Shop — FYSER Marketplace',
  description: 'Browse verified creators, independent sellers, and businesses across Nigeria.',
};

type RawSearchParams = Record<string, string | string[] | undefined>;

function firstString(val: string | string[] | undefined): string {
  if (Array.isArray(val)) return val[0] ?? '';
  return val ?? '';
}

function stringArray(val: string | string[] | undefined): string[] {
  if (!val) return [];
  if (Array.isArray(val)) return val.flatMap((v) => v.split(',')).filter(Boolean);
  return val.split(',').filter(Boolean);
}

const VALID_CONDITIONS = new Set<ProductCondition>(['new', 'like_new', 'good', 'fair']);
const VALID_SORTS = new Set<ProductSort>(['recent', 'price_asc', 'price_desc', 'featured']);

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const sp = await searchParams;

  const q = firstString(sp.q);
  const category = firstString(sp.category);
  const conditions = stringArray(sp.condition).filter((c): c is ProductCondition =>
    VALID_CONDITIONS.has(c as ProductCondition),
  );
  const minPrice = firstString(sp.minPrice);
  const maxPrice = firstString(sp.maxPrice);
  const state = firstString(sp.state);
  const rawSellerType = firstString(sp.sellerType);
  const sellerType: SellerTypeFilter | undefined =
    rawSellerType === 'individual' || rawSellerType === 'business'
      ? rawSellerType
      : undefined;
  const rawSort = firstString(sp.sort);
  const sort: ProductSort = VALID_SORTS.has(rawSort as ProductSort)
    ? (rawSort as ProductSort)
    : 'recent';
  const page = Math.max(1, Number.parseInt(firstString(sp.page) || '1', 10) || 1);

  const [categories, searchResult, wishlistIds] = await Promise.all([
    listActiveCategories().catch(() => []),
    searchMarketplaceProducts({
      query: q || undefined,
      categorySlug: category || undefined,
      conditions,
      minPriceNaira: minPrice || undefined,
      maxPriceNaira: maxPrice || undefined,
      state: state || undefined,
      sellerType,
      sort,
      page,
      pageSize: 12,
    }),
    getUserWishlistIds().catch(() => new Set<string>()),
  ]);

  function pageHref(targetPage: number): string {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (category) params.set('category', category);
    conditions.forEach((c) => params.append('condition', c));
    if (minPrice) params.set('minPrice', minPrice);
    if (maxPrice) params.set('maxPrice', maxPrice);
    if (state) params.set('state', state);
    if (sellerType) params.set('sellerType', sellerType);
    if (sort !== 'recent') params.set('sort', sort);
    if (targetPage > 1) params.set('page', String(targetPage));
    const qs = params.toString();
    return qs ? `/shop?${qs}` : '/shop';
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-ink">
            Shop FYSER
          </h1>
          <p className="mt-1 text-sm text-fyser-muted">
            {searchResult.total} {searchResult.total === 1 ? 'item' : 'items'} available
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="lg:col-span-3">
          <ShopFilters
            categories={categories}
            initialValues={{
              q,
              category,
              conditions,
              minPrice,
              maxPrice,
              state,
              sellerType: sellerType ?? '',
              sort,
            }}
          />
        </aside>

        <section className="lg:col-span-9">
          {searchResult.items.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {searchResult.items.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isWishlisted={wishlistIds.has(product.id)}
                  />
                ))}
              </div>

              {searchResult.totalPages > 1 && (
                <nav
                  aria-label="Pagination"
                  className="mt-10 flex items-center justify-center gap-2"
                >
                  {page > 1 && (
                    <Link
                      href={pageHref(page - 1)}
                      className="btn-pill btn-secondary px-4 text-sm"
                    >
                      Previous
                    </Link>
                  )}

                  <span className="px-3 text-sm text-fyser-muted">
                    Page {page} of {searchResult.totalPages}
                  </span>

                  {page < searchResult.totalPages && (
                    <Link
                      href={pageHref(page + 1)}
                      className="btn-pill btn-secondary px-4 text-sm"
                    >
                      Next
                    </Link>
                  )}
                </nav>
              )}
            </>
          ) : (
            <div className="card-fyser p-10 text-center">
              <h2 className="font-heading text-xl font-semibold text-ink">
                No matching items found
              </h2>
              <p className="mt-2 text-sm text-fyser-muted max-w-md mx-auto">
                Try broadening your search, removing a condition filter, or clearing
                your price range.
              </p>
              <div className="mt-6">
                <Link href="/shop" className="btn-pill btn-primary text-sm">
                  Clear all filters
                </Link>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
