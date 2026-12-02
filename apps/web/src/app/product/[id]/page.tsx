import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ProductCard } from '@/components/ProductCard';
import { ProductGallery } from '@/components/ProductGallery';
import { ProductPurchaseActions } from '@/components/ProductPurchaseActions';
import { ReportButton } from '@/components/ReportButton';
import { WishlistButton } from '@/components/WishlistButton';
import {
  formatConditionLabel,
  getPublicProductById,
  getSimilarPublicProducts,
  getUserWishlistIds,
} from '@/lib/api/marketplace';
import { formatKoboToNaira } from '@/lib/money';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUser } from '@/lib/supabase/user';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await getPublicProductById(id).catch(() => null);

  if (!product) {
    return {
      title: 'Product not found — FYSER',
      description: 'This listing may have been removed or is no longer available.',
    };
  }

  const description = product.description.slice(0, 160);
  const ogImage = product.imageUrls[0];

  return {
    title: `${product.title} — FYSER`,
    description,
    openGraph: {
      title: `${product.title} · ${formatKoboToNaira(product.price_kobo)}`,
      description,
      images: ogImage ? [{ url: ogImage, alt: product.title }] : [],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getPublicProductById(id);

  if (!product) {
    notFound();
  }

  const supabase = await createClient();
  const [similarItems, wishlistIds, currentUser, reviewsRes, ratingRes] =
    await Promise.all([
      getSimilarPublicProducts(product.category_id, product.id, 4),
      getUserWishlistIds().catch(() => new Set<string>()),
      getCurrentUser().catch(() => null),
      supabase
        .from('public_reviews')
        .select('id, rating, comment, created_at, reviewer_name')
        .eq('product_id', product.id)
        .order('created_at', { ascending: false })
        .limit(10),
      supabase
        .from('seller_ratings')
        .select('avg_rating, review_count')
        .eq('seller_id', product.seller_id)
        .maybeSingle(),
    ]);
  const isWishlisted = wishlistIds.has(product.id);
  const isOwnProduct = currentUser?.id === product.seller_id;
  const reviews = reviewsRes.data ?? [];
  const sellerRating = ratingRes.data;

  return (
    <main className="mx-auto max-w-7xl px-4 py-10">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-sm text-fyser-muted">
        <Link href="/shop" className="hover:text-ink transition-colors">
          Shop
        </Link>
        <span>/</span>
        {product.category_slug && product.category_name && (
          <>
            <Link
              href={`/shop?category=${encodeURIComponent(product.category_slug)}`}
              className="hover:text-ink transition-colors"
            >
              {product.category_name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="truncate text-ink font-medium">{product.title}</span>
      </nav>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-6">
          <ProductGallery title={product.title} imageUrls={product.imageUrls} />
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="rounded-full bg-tint-warm px-3 py-1 text-xs font-medium text-ink">
                {formatConditionLabel(product.condition)}
              </span>
              {product.category_name && (
                <span className="rounded-full bg-tint px-3 py-1 text-xs font-medium text-accent">
                  {product.category_name}
                </span>
              )}
              {product.is_featured && (
                <span className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-ground">
                  Featured
                </span>
              )}
            </div>

            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-ink leading-tight">
              {product.title}
            </h1>

            <p className="mt-3 font-heading text-3xl font-bold text-accent">
              {formatKoboToNaira(product.price_kobo)}
            </p>

            <p className="mt-2 text-sm text-fyser-muted">
              {product.location_city}, {product.location_state} ·{' '}
              {product.stock_quantity > 0
                ? `${product.stock_quantity} in stock`
                : 'Out of stock'}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <ProductPurchaseActions
              productId={product.id}
              stockQuantity={product.stock_quantity}
              isOwnProduct={isOwnProduct}
            />
            <WishlistButton
              productId={product.id}
              initialSaved={isWishlisted}
              variant="pill"
            />
          </div>

          <div className="flex items-center justify-end">
            <ReportButton
              targetType="product"
              targetId={product.id}
              label="Report listing"
            />
          </div>

          {/* Description */}
          <div className="card-fyser p-5">
            <h2 className="font-heading text-base font-semibold text-ink">
              Description
            </h2>
            <p className="mt-2 whitespace-pre-line text-sm text-fyser-muted leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Seller Card */}
          <div className="card-fyser p-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-fyser-muted">
                Sold by
              </p>
              <div className="mt-1 flex items-center gap-2">
                {product.store_slug ? (
                  <Link
                    href={`/store/${encodeURIComponent(product.store_slug)}`}
                    className="font-heading text-lg font-bold text-ink hover:text-accent hover:underline"
                  >
                    {product.store_name}
                  </Link>
                ) : (
                  <span className="font-heading text-lg font-bold text-ink">
                    {product.store_name}
                  </span>
                )}
                {product.verification_status === 'verified' && (
                  <span className="rounded-full bg-tint px-2.5 py-0.5 text-xs font-medium text-accent">
                    Verified
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-fyser-muted capitalize">
                {product.seller_type} seller · {product.seller_city},{' '}
                {product.seller_state}
                {sellerRating?.review_count
                  ? ` · ★ ${sellerRating.avg_rating ?? '—'} (${sellerRating.review_count})`
                  : ''}
              </p>
            </div>
            {product.store_slug ? (
              <Link
                href={`/store/${encodeURIComponent(product.store_slug)}`}
                className="btn-pill btn-secondary px-4 text-xs shrink-0"
              >
                Visit store
              </Link>
            ) : (
              <Link
                href={`/shop?sellerType=${encodeURIComponent(product.seller_type)}`}
                className="btn-pill btn-secondary px-4 text-xs shrink-0"
              >
                More listings
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-14 pt-10 border-t border-fyser-border">
        <h2 className="font-heading text-2xl font-bold text-ink">
          Customer reviews ({reviews.length})
        </h2>
        {reviews.length === 0 ? (
          <p className="mt-2 text-sm text-fyser-muted">
            No reviews for this item yet.
          </p>
        ) : (
          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviews.map((rev) => (
              <div key={rev.id} className="card-fyser p-5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-ink">
                    {rev.reviewer_name ?? 'Buyer'}
                  </span>
                  <span className="text-xs font-semibold text-amber-600">
                    {'★'.repeat(rev.rating ?? 0)}
                    {'☆'.repeat(Math.max(0, 5 - (rev.rating ?? 0)))}
                  </span>
                </div>
                {rev.comment && (
                  <p className="text-sm text-fyser-muted leading-relaxed">
                    {rev.comment}
                  </p>
                )}
                {rev.created_at && (
                  <p className="text-[11px] text-fyser-muted">
                    {new Date(rev.created_at).toLocaleDateString()}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Similar Items */}
      {similarItems.length > 0 && (
        <section className="mt-16 pt-10 border-t border-fyser-border">
          <div className="flex items-end justify-between mb-6">
            <h2 className="font-heading text-2xl font-bold text-ink">
              Similar items
            </h2>
            {product.category_slug && (
              <Link
                href={`/shop?category=${encodeURIComponent(product.category_slug)}`}
                className="text-sm font-medium text-accent hover:underline"
              >
                See more in {product.category_name} →
              </Link>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {similarItems.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                isWishlisted={wishlistIds.has(item.id)}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
