import type { Metadata } from 'next';
import Link from 'next/link';
import type { AddressRow } from '@/components/account/AddressesManager';
import { CheckoutForm } from '@/components/checkout/CheckoutForm';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUser } from '@/lib/supabase/user';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Checkout — FYSER',
  description: 'Enter delivery details and complete your FYSER order.',
};

export default async function CheckoutPage() {
  const user = await getCurrentUser();
  let savedAddresses: AddressRow[] = [];

  if (user) {
    const supabase = await createClient();
    const { data } = await supabase
      .from('addresses')
      .select(
        'id, label, recipient_name, phone, state, city, address_line, landmark, is_default',
      )
      .eq('user_id', user.id)
      .order('is_default', { ascending: false })
      .order('created_at', { ascending: false });
    savedAddresses = (data ?? []) as AddressRow[];
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold text-ink">Checkout</h1>
          <p className="mt-1 text-sm text-fyser-muted">
            Confirm your delivery details to place your order.
          </p>
        </div>
        <Link href="/cart" className="btn-pill btn-secondary text-sm">
          ← Back to cart
        </Link>
      </div>

      <CheckoutForm
        savedAddresses={savedAddresses}
        isAuthenticated={Boolean(user)}
      />
    </main>
  );
}
