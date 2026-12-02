import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { ProductForm } from '@/components/sell/ProductForm';
import { listActiveCategories } from '@/lib/api/marketplace';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUser } from '@/lib/supabase/user';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'List a product — FYSER',
  description: 'Create a new product listing for your FYSER store.',
};

export default async function NewProductPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login?next=/sell/new');
  }

  const supabase = await createClient();
  const [{ data: sellerProfile }, categories] = await Promise.all([
    supabase
      .from('seller_profiles')
      .select('id, city, state')
      .eq('id', user.id)
      .maybeSingle(),
    listActiveCategories(),
  ]);

  const typedSeller = sellerProfile as { id: string; city: string; state: string } | null;

  if (!typedSeller) {
    redirect('/sell/onboarding');
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-8">
        <span className="inline-block rounded-full bg-tint px-3 py-1 text-xs font-medium text-accent">
          New listing
        </span>
        <h1 className="mt-3 font-heading text-3xl font-bold text-ink">
          List a product
        </h1>
        <p className="mt-1 text-sm text-fyser-muted">
          Add your product details and up to 8 photos. Listings are saved as drafts
          before publishing.
        </p>
      </div>

      <ProductForm
        mode="create"
        userId={user.id}
        categories={categories}
        defaultCity={typedSeller.city}
        defaultState={typedSeller.state}
      />
    </main>
  );
}
