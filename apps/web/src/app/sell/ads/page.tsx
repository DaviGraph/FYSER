import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AdvertRequestForm } from '@/components/sell/AdvertRequestForm';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUser } from '@/lib/supabase/user';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Seller Adverts — FYSER',
  description: 'Request featured placement for your store or listings.',
};

export default async function SellerAdsPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login?next=/sell/ads');
  }

  const supabase = await createClient();
  const { data: seller } = await supabase
    .from('seller_profiles')
    .select('id, store_name')
    .eq('id', user.id)
    .maybeSingle();

  if (!seller) {
    redirect('/sell/onboarding');
  }

  const [requestsRes, productsRes] = await Promise.all([
    supabase
      .from('advert_requests')
      .select('*')
      .eq('seller_id', user.id)
      .order('created_at', { ascending: false })
      .limit(30),
    supabase
      .from('products')
      .select('id, title')
      .eq('seller_id', user.id)
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .limit(50),
  ]);

  const requests = requestsRes.data ?? [];
  const products = productsRes.data ?? [];

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold text-ink">
            Advert requests
          </h1>
          <p className="mt-1 text-sm text-fyser-muted">
            Promote {seller.store_name} or specific listings on FYSER.
          </p>
        </div>
        <Link href="/sell" className="btn-pill btn-secondary text-sm">
          ← Seller dashboard
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5">
          <AdvertRequestForm products={products} />
        </div>

        <section className="lg:col-span-7 space-y-4">
          <h2 className="font-heading text-xl font-bold text-ink">
            Your requests ({requests.length})
          </h2>

          {requests.length === 0 ? (
            <div className="card-fyser p-8 text-center text-sm text-fyser-muted">
              No advert requests submitted yet.
            </div>
          ) : (
            requests.map((req) => (
              <div key={req.id} className="card-fyser p-5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-heading text-base font-bold text-ink">
                    {req.title}
                  </h3>
                  <span className="rounded-full bg-tint-warm px-3 py-1 text-xs font-semibold capitalize text-ink">
                    {req.status}
                  </span>
                </div>
                {req.message && (
                  <p className="text-sm text-fyser-muted">{req.message}</p>
                )}
                {(req.requested_start || req.requested_end) && (
                  <p className="text-xs text-fyser-muted">
                    Requested window: {req.requested_start ?? 'Flexible'} →{' '}
                    {req.requested_end ?? 'Flexible'}
                  </p>
                )}
                {req.admin_note && (
                  <p className="text-xs text-ink bg-tint/50 rounded-xl px-3 py-2">
                    Admin note: {req.admin_note}
                  </p>
                )}
              </div>
            ))
          )}
        </section>
      </div>
    </main>
  );
}
