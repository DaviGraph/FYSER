import type { Metadata } from 'next';
import { ExternalLink, PackagePlus, Plus } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { SellerProductActions } from '@/components/sell/SellerProductActions';
import { formatConditionLabel } from '@/lib/api/marketplace';
import { formatKoboToNaira } from '@/lib/money';
import { createClient } from '@/lib/supabase/server';
import { getProductImagePublicUrl } from '@/lib/supabase/storage';
import { getCurrentUser } from '@/lib/supabase/user';
import type { SellerProfile } from '@/types/database.types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Seller dashboard — FYSER',
  description: 'Manage your FYSER store listings, drafts, and inventory.',
};

const STATUS_BADGE: Record<string, string> = {
  active: 'bg-tint text-accent',
  draft: 'bg-tint-warm text-ink',
  archived: 'bg-[#F4F0E8] text-fyser-muted',
  removed: 'bg-red-50 text-red-800',
};

interface SellerListingRow {
  id: string;
  title: string;
  status: string;
  condition: string;
  price_kobo: number;
  stock_quantity: number;
  location_city: string;
  location_state: string;
  updated_at: string;
  categories: { name: string } | null;
  product_images: Array<{ storage_path: string; sort_order: number }>;
}

export default async function SellerDashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login?next=/sell');
  }

  const supabase = await createClient();
  const { data: sellerProfileData } = await supabase
    .from('seller_profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  const sellerProfile = sellerProfileData as SellerProfile | null;
  if (!sellerProfile) {
    redirect('/sell/onboarding');
  }

  const { data: listingsData, error } = await supabase
    .from('products')
    .select(
      'id, title, status, condition, price_kobo, stock_quantity, location_city, location_state, updated_at, categories(name), product_images(storage_path, sort_order)',
    )
    .eq('seller_id', user.id)
    .order('updated_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to load listings: ${error.message}`);
  }

  const listings = (listingsData ?? []) as unknown as SellerListingRow[];

  return (
    <main className="mx-auto max-w-7xl px-4 py-10">
      {/* Store Header */}
      <div className="card-fyser p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-tint px-3 py-1 text-xs font-medium text-accent capitalize">
              {sellerProfile.seller_type} store
            </span>
            {sellerProfile.verification_status === 'verified' && (
              <span className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-ground">
                Verified ✓
              </span>
            )}
          </div>
          <h1 className="mt-2 font-heading text-3xl font-bold text-ink">
            {sellerProfile.store_name}
          </h1>
          <p className="mt-1 text-sm text-fyser-muted">
            {sellerProfile.city}, {sellerProfile.state} ·{' '}
            <Link
              href={`/store/${encodeURIComponent(sellerProfile.store_slug)}`}
              className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
            >
              <span>View public store</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link href="/sell/orders" className="btn-pill btn-secondary px-4 text-sm">
            Orders
          </Link>
          <Link href="/sell/ads" className="btn-pill btn-secondary px-4 text-sm">
            Adverts
          </Link>
          <Link href="/sell/new" className="btn-pill btn-primary gap-2 px-5 text-sm">
            <Plus className="h-4 w-4" />
            <span>List a product</span>
          </Link>
        </div>
      </div>

      {/* Listings */}
      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-heading text-xl font-bold text-ink">
            My listings ({listings.length})
          </h2>
        </div>

        {listings.length > 0 ? (
          <div className="space-y-4">
            {listings.map((item) => {
              const sortedImages = [...(item.product_images ?? [])].sort(
                (a, b) => a.sort_order - b.sort_order,
              );
              const thumbUrl = sortedImages[0]
                ? getProductImagePublicUrl(supabase, sortedImages[0].storage_path)
                : null;
              const badgeClass =
                STATUS_BADGE[item.status] ?? 'bg-[#F4F0E8] text-fyser-muted';

              return (
                <div
                  key={item.id}
                  className="card-fyser p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-tint-warm border border-fyser-border">
                      {thumbUrl ? (
                        <Image
                          src={thumbUrl}
                          alt={item.title}
                          fill
                          sizes="96px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-xs text-fyser-muted">
                          No photo
                        </div>
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${badgeClass}`}
                        >
                          {item.status}
                        </span>
                        <span className="text-xs text-fyser-muted">
                          {item.categories?.name ?? 'Uncategorized'} ·{' '}
                          {formatConditionLabel(item.condition)}
                        </span>
                      </div>

                      <h3 className="mt-1 font-heading text-base font-semibold text-ink truncate">
                        {item.title}
                      </h3>

                      <p className="mt-1 text-sm font-semibold text-accent">
                        {formatKoboToNaira(item.price_kobo)}{' '}
                        <span className="font-normal text-xs text-fyser-muted">
                          · {item.stock_quantity} in stock · {item.location_city},{' '}
                          {item.location_state}
                        </span>
                      </p>
                    </div>
                  </div>

                  <SellerProductActions productId={item.id} status={item.status} />
                </div>
              );
            })}
          </div>
        ) : (
          <div className="card-fyser p-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-tint text-accent">
              <PackagePlus className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-heading text-lg font-semibold text-ink">
              No listings yet
            </h3>
            <p className="mt-1 text-sm text-fyser-muted">
              Add your first product with photos and pricing to start selling on FYSER.
            </p>
            <div className="mt-6">
              <Link href="/sell/new" className="btn-pill btn-primary gap-2 text-sm">
                <Plus className="h-4 w-4" />
                <span>List a product</span>
              </Link>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
