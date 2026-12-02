import type { Metadata } from 'next';
import { Heart } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ProductCard } from '@/components/ProductCard';
import { getUserWishlistProducts } from '@/lib/api/marketplace';
import { getCurrentUser } from '@/lib/supabase/user';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Wishlist — FYSER',
  description: 'Items you have saved on FYSER Marketplace.',
};

export default async function WishlistPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login?next=/account/wishlist');
  }

  const items = await getUserWishlistProducts();

  return (
    <main className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-ink">
            Your wishlist
          </h1>
          <p className="mt-1 text-sm text-fyser-muted">
            {items.length} saved {items.length === 1 ? 'item' : 'items'}
          </p>
        </div>
        <Link href="/shop" className="btn-pill btn-secondary px-5 text-sm">
          Browse marketplace
        </Link>
      </div>

      {items.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {items.map((product) => (
            <ProductCard key={product.id} product={product} isWishlisted />
          ))}
        </div>
      ) : (
        <div className="card-fyser p-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-tint text-accent">
            <Heart className="h-5 w-5" />
          </div>
          <h2 className="mt-4 font-heading text-lg font-semibold text-ink">
            No saved items yet
          </h2>
          <p className="mt-1 text-sm text-fyser-muted">
            Tap the heart icon on any listing to save it here for later.
          </p>
          <div className="mt-6">
            <Link href="/shop" className="btn-pill btn-primary text-sm">
              Explore the marketplace
            </Link>
          </div>
        </div>
      )}
    </main>
  );
}
