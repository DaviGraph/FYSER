import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { OrderStatusBadge } from '@/components/orders/OrderStatusBadge';
import { SellerOrderStatusForm } from '@/components/orders/SellerOrderStatusForm';
import { isValidUuid } from '@/lib/api/marketplace';
import { formatKoboToNaira } from '@/lib/money';
import { createClient } from '@/lib/supabase/server';
import { getProductImagePublicUrl } from '@/lib/supabase/storage';
import { getCurrentUser } from '@/lib/supabase/user';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Manage Order — FYSER Seller',
  description: 'Review order items and update shipping status.',
};

export default async function SellerOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!isValidUuid(id)) notFound();

  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?next=/sell/orders/${id}`);
  }

  const supabase = await createClient();
  const { data: order } = await supabase
    .from('orders')
    .select('*')
    .eq('id', id)
    .eq('seller_id', user.id)
    .maybeSingle();

  if (!order) {
    notFound();
  }

  const [itemsRes, historyRes] = await Promise.all([
    supabase
      .from('order_items')
      .select('*')
      .eq('order_id', order.id)
      .order('id', { ascending: true }),
    supabase
      .from('order_status_history')
      .select('*')
      .eq('order_id', order.id)
      .order('created_at', { ascending: true }),
  ]);

  const items = itemsRes.data ?? [];
  const history = historyRes.data ?? [];

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-ink">
              Order {order.order_number}
            </h1>
            <OrderStatusBadge status={order.status} />
          </div>
          <p className="mt-1 text-sm text-fyser-muted">
            Placed {new Date(order.placed_at).toLocaleString()}
          </p>
        </div>
        <Link href="/sell/orders" className="btn-pill btn-secondary text-sm">
          ← All seller orders
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <section className="card-fyser p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold text-ink">Items</h2>
            <div className="divide-y divide-fyser-border">
              {items.map((item) => {
                const imgUrl = item.image_path_snapshot
                  ? getProductImagePublicUrl(item.image_path_snapshot)
                  : null;
                return (
                  <div
                    key={item.id}
                    className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-fyser-border bg-tint-warm/40">
                        {imgUrl ? (
                          <img
                            src={imgUrl}
                            alt={item.title_snapshot}
                            className="h-full w-full object-cover"
                          />
                        ) : null}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-ink line-clamp-1">
                          {item.title_snapshot}
                        </p>
                        <p className="text-xs text-fyser-muted">
                          Qty {item.quantity} ×{' '}
                          {formatKoboToNaira(item.unit_price_kobo)}
                        </p>
                      </div>
                    </div>
                    <span className="font-heading font-semibold text-ink shrink-0">
                      {formatKoboToNaira(item.line_total_kobo)}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="card-fyser p-6 space-y-3">
            <h2 className="font-heading text-lg font-bold text-ink">
              Buyer delivery details
            </h2>
            <p className="text-sm text-ink font-medium">
              {order.recipient_name} · {order.phone}
            </p>
            <p className="text-sm text-fyser-muted">
              {order.address_line}, {order.city}, {order.state}
            </p>
            {order.landmark && (
              <p className="text-xs text-fyser-muted">
                Landmark: {order.landmark}
              </p>
            )}
            <div className="border-t border-fyser-border pt-3 flex items-center justify-between text-base">
              <span className="font-semibold text-ink">Order total</span>
              <span className="font-heading text-xl font-bold text-accent">
                {formatKoboToNaira(order.total_kobo)}
              </span>
            </div>
          </section>
        </div>

        <aside className="lg:col-span-5 space-y-6">
          <SellerOrderStatusForm
            orderId={order.id}
            currentStatus={order.status}
          />

          <div className="card-fyser p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold text-ink">
              Timeline
            </h2>
            {history.length === 0 ? (
              <p className="text-xs text-fyser-muted">No updates yet.</p>
            ) : (
              <ol className="space-y-3 border-l-2 border-fyser-border pl-4">
                {history.map((h) => (
                  <li key={h.id} className="space-y-0.5">
                    <p className="text-sm font-semibold text-ink capitalize">
                      {h.to_status.replace(/_/g, ' ')}
                    </p>
                    {h.note && (
                      <p className="text-xs text-fyser-muted">{h.note}</p>
                    )}
                    <p className="text-[11px] text-fyser-muted">
                      {new Date(h.created_at).toLocaleString()}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}
