import type { Metadata } from 'next';
import { MapPin, Store } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ProductCard } from '@/components/ProductCard';
import { ReportButton } from '@/components/ReportButton';
import {
  getPublicProductsBySellerId,
  getPublicSellerBySlug,
  getUserWishlistIds,
} from '@/lib/api/marketplace';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const seller = await getPublicSellerBySlug(slug).catch(() => null);

  if (!seller) {
    return {
      title: 'Store not found — FYSER',
      description: 'This seller storefront could not be found.',
    };
  }

  const description =
    seller.bio?.slice(0, 160) ||
    `Browse listings from ${seller.store_name} in ${seller.city ?? ''}, ${seller.state ?? ''} on FYSER.`;

  return {
    title: `${seller.store_name ?? 'Store'} — FYSER`,
    description,
    openGraph: {
      title: `${seller.store_name ?? 'Store'} — FYSER Marketplace`,
      description,
    },
  };
}

export default async function PublicStorePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const seller = await getPublicSellerBySlug(slug);

  if (!seller || !seller.seller_id) {
    notFound();
  }

  const [products, wishlistIds] = await Promise.all([
    getPublicProductsBySellerId(seller.seller_id),
    getUserWishlistIds().catch(() => new Set<string>()),
  ]);

  return (
    <main className="mx-auto max-w-7xl px-4 py-10">
      {/* Store Header */}
      <section className="card-fyser p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-tint px-3 py-1 text-xs font-medium text-accent capitalize">
                <Store className="h-3.5 w-3.5" />
                {seller.seller_type ?? 'individual'} seller
              </span>
              {seller.verification_status === 'verified' && (
                <span className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-ground">
                  Verified store ✓
                </span>
              )}
            </div>

            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-ink">
              {seller.store_name}
            </h1>

            <p className="inline-flex items-center gap-1.5 text-sm text-fyser-muted">
              <MapPin className="h-4 w-4 shrink-0" />
              <span>
                {seller.city}, {seller.state}
              </span>
            </p>

            {seller.bio && (
              <p className="max-w-2xl whitespace-pre-line text-sm text-fyser-muted leading-relaxed">
                {seller.bio}
              </p>
            )}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <ReportButton
              targetType="seller"
              targetId={seller.seller_id}
              label="Report store"
            />
          </div>
        </div>
      </section>

      {/* Store Listings */}
      <section className="mt-10">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-heading text-2xl font-bold text-ink">
              Listings
            </h2>
            <p className="mt-1 text-sm text-fyser-muted">
              {products.length} {products.length === 1 ? 'item' : 'items'} available
            </p>
          </div>
          <Link href="/shop" className="text-sm font-medium text-accent hover:underline">
            Browse all FYSER →
          </Link>
        </div>

        {products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistIds.has(product.id)}
              />
            ))}
          </div>
        ) : (
          <div className="card-fyser p-10 text-center">
            <p className="font-heading text-base font-semibold text-ink">
              No active listings yet
            </p>
            <p className="mt-1 text-sm text-fyser-muted">
              This store hasn&apos;t published any items yet. Check back soon or explore the marketplace.
            </p>
            <div className="mt-5">
              <Link href="/shop" className="btn-pill btn-primary text-sm">
                Explore marketplace
              </Link>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
