import type { Metadata } from 'next';
import { Heart, MapPin, MessageSquare, Package, Shield, Store } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ProfileForm } from '@/components/account/ProfileForm';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUserContext } from '@/lib/supabase/user';
import type { SellerProfile } from '@/types/database.types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Account — FYSER',
  description: 'Manage your FYSER profile, wishlist, and store access.',
};

export default async function AccountPage() {
  const ctx = await getCurrentUserContext();
  if (!ctx) {
    redirect('/login?next=/account');
  }

  const supabase = await createClient();
  const { data: sellerData } = await supabase
    .from('seller_profiles')
    .select('store_name, store_slug, verification_status')
    .eq('id', ctx.user.id)
    .maybeSingle();

  const seller = sellerData as Pick<
    SellerProfile,
    'store_name' | 'store_slug' | 'verification_status'
  > | null;
  const isAdmin = ctx.roles.includes('admin');

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 space-y-8">
      <div>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-ink">
          Your account
        </h1>
        <p className="mt-1 text-sm text-fyser-muted">
          Manage your profile details, saved items, and store settings.
        </p>
      </div>

      {ctx.profile?.is_suspended && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800"
        >
          <p className="font-semibold">Account suspended</p>
          {ctx.profile.suspension_reason && (
            <p className="mt-1">Reason: {ctx.profile.suspension_reason}</p>
          )}
        </div>
      )}

      {/* Quick links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Link
          href="/orders"
          className="card-fyser p-5 flex items-start gap-3 hover:border-accent transition-colors"
        >
          <Package className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
          <div>
            <p className="font-heading text-base font-semibold text-ink">
              Orders
            </p>
            <p className="mt-0.5 text-xs text-fyser-muted">
              Track purchases, confirm delivery, and leave reviews.
            </p>
          </div>
        </Link>

        <Link
          href="/account/addresses"
          className="card-fyser p-5 flex items-start gap-3 hover:border-accent transition-colors"
        >
          <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
          <div>
            <p className="font-heading text-base font-semibold text-ink">
              Addresses
            </p>
            <p className="mt-0.5 text-xs text-fyser-muted">
              Manage your saved delivery addresses.
            </p>
          </div>
        </Link>

        <Link
          href="/messages"
          className="card-fyser p-5 flex items-start gap-3 hover:border-accent transition-colors"
        >
          <MessageSquare className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
          <div>
            <p className="font-heading text-base font-semibold text-ink">
              Messages
            </p>
            <p className="mt-0.5 text-xs text-fyser-muted">
              Chat with buyers and sellers.
            </p>
          </div>
        </Link>

        <Link
          href="/account/wishlist"
          className="card-fyser p-5 flex items-start gap-3 hover:border-accent transition-colors"
        >
          <Heart className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
          <div>
            <p className="font-heading text-base font-semibold text-ink">
              Wishlist
            </p>
            <p className="mt-0.5 text-xs text-fyser-muted">
              View items you saved for later.
            </p>
          </div>
        </Link>

        <Link
          href={seller ? '/sell' : '/sell/onboarding'}
          className="card-fyser p-5 flex items-start gap-3 hover:border-accent transition-colors"
        >
          <Store className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
          <div>
            <p className="font-heading text-base font-semibold text-ink">
              {seller ? seller.store_name : 'Open a store'}
            </p>
            <p className="mt-0.5 text-xs text-fyser-muted">
              {seller
                ? 'Manage your listings in the seller dashboard.'
                : 'Start selling as an individual or business.'}
            </p>
          </div>
        </Link>

        {isAdmin && (
          <Link
            href="/admin"
            className="card-fyser p-5 flex items-start gap-3 hover:border-accent transition-colors"
          >
            <Shield className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
            <div>
              <p className="font-heading text-base font-semibold text-ink">
                Admin moderation
              </p>
              <p className="mt-0.5 text-xs text-fyser-muted">
                Review reports, sellers, listings, and users.
              </p>
            </div>
          </Link>
        )}
      </div>

      {/* Profile Form */}
      <ProfileForm
        email={ctx.user.email ?? ''}
        initialFullName={ctx.profile?.full_name ?? ''}
        initialPhone={ctx.profile?.phone ?? ''}
        initialCity={ctx.profile?.city ?? ''}
        initialState={ctx.profile?.state ?? ''}
      />
    </main>
  );
}
