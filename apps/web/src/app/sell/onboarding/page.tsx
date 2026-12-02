import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { SellerOnboardingForm } from '@/components/sell/SellerOnboardingForm';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUser } from '@/lib/supabase/user';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Open your store — FYSER',
  description: 'Set up your individual or business storefront on FYSER.',
};

export default async function SellerOnboardingPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login?next=/sell/onboarding');
  }

  const supabase = await createClient();
  const { data: existingSeller } = await supabase
    .from('seller_profiles')
    .select('id')
    .eq('id', user.id)
    .maybeSingle();

  if (existingSeller) {
    redirect('/sell');
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <div className="mb-8">
        <span className="inline-block rounded-full bg-tint px-3 py-1 text-xs font-medium text-accent">
          Seller onboarding
        </span>
        <h1 className="mt-3 font-heading text-3xl sm:text-4xl font-bold text-ink">
          Open your FYSER store
        </h1>
        <p className="mt-2 text-sm text-fyser-muted">
          Choose an individual or business profile, pick your store URL, and start
          listing products across Nigeria.
        </p>
      </div>

      <SellerOnboardingForm />
    </main>
  );
}
