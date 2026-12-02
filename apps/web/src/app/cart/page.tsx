import type { Metadata } from 'next';
import { CartView } from '@/components/cart/CartView';

export const metadata: Metadata = {
  title: 'Your Cart — FYSER',
  description: 'Review items in your FYSER Marketplace cart before checkout.',
};

export default function CartPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8">
        <h1 className="font-heading text-3xl font-bold text-ink">Your cart</h1>
        <p className="mt-1 text-sm text-fyser-muted">
          Live availability and pricing are verified from FYSER before checkout.
        </p>
      </div>
      <CartView />
    </main>
  );
}
