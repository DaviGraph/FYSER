import type { Metadata } from 'next';
import { Package } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { OrderStatusBadge } from '@/components/orders/OrderStatusBadge';
import { formatKoboToNaira } from '@/lib/money';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUser } from '@/lib/supabase/user';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Your Orders — FYSER',
  description: 'Track your FYSER Marketplace orders.',
};

export default async function BuyerOrdersPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login?next=/orders');
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from('orders')
    .select('id, order_number, status, total_kobo, placed_at, city, state')
    .eq('buyer_id', user.id)
    .order('placed_at', { ascending: false })
    .limit(50);

  const orders = data ?? [];

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold text-ink">
            Your orders
          </h1>
          <p className="mt-1 text-sm text-fyser-muted">
            Track deliveries, confirm receipt, and review completed purchases.
          </p>
        </div>
        <Link href="/shop" className="btn-pill btn-secondary text-sm">
          Continue shopping
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="card-fyser p-10 text-center">
          <Package className="mx-auto h-10 w-10 text-fyser-muted" />
          <h2 className="mt-4 font-heading text-xl font-bold text-ink">
            No orders yet
          </h2>
          <p className="mt-2 text-sm text-fyser-muted">
            When you buy an item on FYSER, your order will appear here.
          </p>
          <div className="mt-6">
            <Link href="/shop" className="btn-pill btn-primary text-sm">
              Explore shop
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className="card-fyser p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-accent transition-colors block"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-heading text-base font-bold text-ink">
                    {order.order_number}
                  </span>
                  <OrderStatusBadge status={order.status} />
                </div>
                <p className="text-xs text-fyser-muted">
                  Placed {new Date(order.placed_at).toLocaleDateString()} ·{' '}
                  {order.city}, {order.state}
                </p>
              </div>
              <div className="flex items-center justify-between sm:justify-end gap-4">
                <span className="font-heading text-lg font-bold text-accent">
                  {formatKoboToNaira(order.total_kobo)}
                </span>
                <span className="text-xs font-medium text-accent">
                  View details →
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
