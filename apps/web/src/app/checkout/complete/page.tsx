import type { Metadata } from 'next';
import { CheckoutCompleteView } from '@/components/checkout/CheckoutCompleteView';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Payment Status — FYSER',
  description: 'Verify your FYSER Marketplace checkout payment.',
};

export default async function CheckoutCompletePage({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string; trxref?: string }>;
}) {
  const sp = await searchParams;
  const reference = sp.reference ?? sp.trxref ?? null;

  return (
    <main className="mx-auto max-w-4xl px-4 py-16">
      <CheckoutCompleteView reference={reference} />
    </main>
  );
}
