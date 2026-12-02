import Link from 'next/link';
import { ProductCard } from '@/components/ProductCard';
import {
  getUserWishlistIds,
  listActiveCategories,
  searchMarketplaceProducts,
} from '@/lib/api/marketplace';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [categories, freshResult, wishlistIds] = await Promise.all([
    listActiveCategories().catch(() => []),
    searchMarketplaceProducts({ sort: 'recent', page: 1, pageSize: 4 }).catch(
      () => ({ items: [], total: 0, page: 1, pageSize: 4, totalPages: 1 }),
    ),
    getUserWishlistIds().catch(() => new Set<string>()),
  ]);

  return (
    <main>
      {/* 1. Hero */}
      <section className="mx-auto max-w-7xl px-4 pt-14 pb-12 text-center">
        <div className="inline-block rounded-full bg-tint px-4 py-1.5 text-xs sm:text-sm font-medium text-accent mb-6">
          SHOWCASE · DISCOVER · CONNECT · TRADE
        </div>
        <h1 className="mx-auto max-w-3xl font-heading text-4xl sm:text-6xl font-bold tracking-tight text-ink leading-tight">
          Show what you make. Find what you need.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-base sm:text-xl text-fyser-muted leading-relaxed">
          FYSER brings creators, independent sellers and businesses together with
          buyers. Message a seller, or buy right away.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link href="/shop" className="btn-pill btn-primary text-base shadow-sm">
            Explore the marketplace
          </Link>
          <Link href="/sell" className="btn-pill btn-secondary text-base">
            Start selling
          </Link>
        </div>

        {/* 2. Category Chips */}
        {categories.length > 0 && (
          <div className="mt-12 flex flex-wrap items-center justify-center gap-2.5">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/shop?category=${encodeURIComponent(cat.slug)}`}
                className="rounded-full border border-fyser-border bg-white px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-accent hover:bg-tint hover:text-accent"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* 3. Fresh on FYSER */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink">
              Fresh on FYSER
            </h2>
            <p className="mt-1 text-sm text-fyser-muted">
              The newest listings from verified creators and independent sellers.
            </p>
          </div>
          <Link
            href="/shop?sort=recent"
            className="text-sm font-medium text-accent hover:underline shrink-0"
          >
            View all →
          </Link>
        </div>

        {freshResult.items.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {freshResult.items.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistIds.has(product.id)}
              />
            ))}
          </div>
        ) : (
          <div className="card-fyser p-8 text-center">
            <p className="font-heading text-base font-semibold text-ink">
              No listings live yet
            </p>
            <p className="mt-1 text-sm text-fyser-muted">
              Be the first seller to publish an item on FYSER.
            </p>
            <div className="mt-4">
              <Link href="/sell" className="btn-pill btn-primary text-sm">
                List your first item
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* 4. Two ways to buy */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="mb-6">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink">
            Two ways to buy
          </h2>
          <p className="mt-1 text-sm text-fyser-muted">
            Flexible discovery built for how people actually trade.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="card-fyser p-6 sm:p-8">
            <span className="inline-block rounded-full bg-tint px-3 py-1 text-xs font-medium text-accent">
              Direct connection
            </span>
            <h3 className="mt-4 font-heading text-xl font-bold text-ink">
              Message a seller
            </h3>
            <p className="mt-2 text-sm text-fyser-muted leading-relaxed">
              Ask about sizing, condition, pickup location, or custom requests
              before you commit. Inspect verified business and individual profiles.
            </p>
          </div>

          <div className="card-fyser p-6 sm:p-8">
            <span className="inline-block rounded-full bg-tint-warm px-3 py-1 text-xs font-medium text-ink">
              Fast checkout
            </span>
            <h3 className="mt-4 font-heading text-xl font-bold text-ink">
              Buy right away
            </h3>
            <p className="mt-2 text-sm text-fyser-muted leading-relaxed">
              Transparent Naira pricing with no hidden surprises. Save items to
              your wishlist or move straight to purchase when you find the right fit.
            </p>
          </div>
        </div>
      </section>

      {/* 5. Seller Call-to-Action Band */}
      <section className="mx-auto max-w-7xl px-4 py-12 pb-16">
        <div className="rounded-2xl bg-ink px-6 py-10 sm:px-12 sm:py-14 text-ground flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold">
              Turn your craft or inventory into a storefront.
            </h2>
            <p className="mt-2 text-sm sm:text-base text-ground/80">
              Open an individual or business store in minutes. Upload product
              photos, manage drafts, and reach buyers across Nigeria.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link href="/sell" className="btn-pill btn-primary text-sm sm:text-base">
              Start selling
            </Link>
            <Link
              href="/shop"
              className="btn-pill border border-ground/30 text-ground hover:bg-ground/10 text-sm sm:text-base"
            >
              Browse shop
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
