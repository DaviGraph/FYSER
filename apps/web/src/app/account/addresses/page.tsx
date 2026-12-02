import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  AddressesManager,
  type AddressRow,
} from '@/components/account/AddressesManager';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUser } from '@/lib/supabase/user';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Delivery Addresses — FYSER',
  description: 'Manage your saved delivery addresses for faster checkout.',
};

export default async function AccountAddressesPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login?next=/account/addresses');
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from('addresses')
    .select(
      'id, label, recipient_name, phone, state, city, address_line, landmark, is_default',
    )
    .eq('user_id', user.id)
    .order('is_default', { ascending: false })
    .order('created_at', { ascending: false });

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold text-ink">
            Delivery addresses
          </h1>
          <p className="mt-1 text-sm text-fyser-muted">
            Save addresses for faster FYSER checkout.
          </p>
        </div>
        <Link href="/account" className="btn-pill btn-secondary text-sm">
          ← Back to account
        </Link>
      </div>

      <AddressesManager initialAddresses={(data ?? []) as AddressRow[]} />
    </main>
  );
}
