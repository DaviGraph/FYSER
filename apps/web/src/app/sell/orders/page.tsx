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
  title: 'Seller Orders — FYSER',
  description: 'Manage incoming customer orders and shipping status.',
};

export default async function SellerOrdersPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login?next=/sell/orders');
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

  const { data } = await supabase
    .from('orders')
    .select(
      'id, order_number, status, total_kobo, placed_at, recipient_name, city, state',
    )
    .eq('seller_id', user.id)
    .order('placed_at', { ascending: false })
    .limit(50);

  const orders = data ?? [];

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold text-ink">
            Seller orders
          </h1>
          <p className="mt-1 text-sm text-fyser-muted">
            Fulfil orders for {seller.store_name}.
          </p>
        </div>
        <Link href="/sell" className="btn-pill btn-secondary text-sm">
          ← Seller dashboard
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="card-fyser p-10 text-center">
          <Package className="mx-auto h-10 w-10 text-fyser-muted" />
          <h2 className="mt-4 font-heading text-xl font-bold text-ink">
            No orders yet
          </h2>
          <p className="mt-2 text-sm text-fyser-muted">
            Orders placed for your listings will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/sell/orders/${order.id}`}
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
                  {order.recipient_name} · {order.city}, {order.state} ·{' '}
                  {new Date(order.placed_at).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center justify-between sm:justify-end gap-4">
                <span className="font-heading text-lg font-bold text-accent">
                  {formatKoboToNaira(order.total_kobo)}
                </span>
                <span className="text-xs font-medium text-accent">
                  Manage →
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
