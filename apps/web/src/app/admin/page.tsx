import type { Metadata } from 'next';
import { ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  AdminAdvertReviewControls,
  AdminOrderControls,
  ProductModerationControls,
  ReportModerationRowActions,
  SellerModerationControls,
  UserModerationControls,
} from '@/components/admin/AdminModerationControls';
import { formatKoboToNaira } from '@/lib/money';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUser } from '@/lib/supabase/user';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin moderation — FYSER',
  description: 'Moderate reports, seller stores, product listings, and users.',
};

type AdminTab =
  | 'overview'
  | 'reports'
  | 'sellers'
  | 'products'
  | 'users'
  | 'orders'
  | 'adverts'
  | 'audit';

const TABS: Array<{ id: AdminTab; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'reports', label: 'Reports' },
  { id: 'sellers', label: 'Sellers' },
  { id: 'products', label: 'Products' },
  { id: 'users', label: 'Users' },
  { id: 'orders', label: 'Orders' },
  { id: 'adverts', label: 'Advert requests' },
  { id: 'audit', label: 'Audit logs' },
];

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login?next=/admin');
  }

  const supabase = await createClient();
  const { data: isAdmin } = await supabase.rpc('is_admin');

  if (!isAdmin) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="card-fyser p-8 sm:p-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-700">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-heading text-2xl font-bold text-ink">
            Admin access required
          </h1>
          <p className="mt-2 text-sm text-fyser-muted">
            Your account does not have permission to view moderation tools.
          </p>
          <div className="mt-6">
            <Link href="/" className="btn-pill btn-primary text-sm">
              Return home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const sp = await searchParams;
  const activeTab: AdminTab = TABS.some((t) => t.id === sp.tab)
    ? (sp.tab as AdminTab)
    : 'overview';

  const [
    reportsRes,
    sellersRes,
    productsRes,
    profilesRes,
    rolesRes,
    ordersRes,
    advertsRes,
    auditRes,
  ] = await Promise.all([
    activeTab === 'reports'
      ? supabase
          .from('reports')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(50)
      : Promise.resolve({ data: [], error: null }),
    activeTab === 'sellers'
      ? supabase
          .from('seller_profiles')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(50)
      : Promise.resolve({ data: [], error: null }),
    activeTab === 'products'
      ? supabase
          .from('products')
          .select(
            'id, title, status, price_kobo, stock_quantity, is_featured, location_city, location_state, seller_profiles(store_name, store_slug)',
          )
          .order('created_at', { ascending: false })
          .limit(50)
      : Promise.resolve({ data: [], error: null }),
    activeTab === 'users'
      ? supabase
          .from('profiles')
          .select(
            'id, full_name, city, state, is_suspended, suspension_reason, created_at',
          )
          .order('created_at', { ascending: false })
          .limit(50)
      : Promise.resolve({ data: [], error: null }),
    activeTab === 'users'
      ? supabase.from('user_roles').select('user_id, role')
      : Promise.resolve({ data: [], error: null }),
    activeTab === 'orders'
      ? supabase
          .from('orders')
          .select('id, order_number, status, total_kobo, placed_at, city, state')
          .order('placed_at', { ascending: false })
          .limit(50)
      : Promise.resolve({ data: [], error: null }),
    activeTab === 'adverts'
      ? supabase
          .from('advert_requests')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(50)
      : Promise.resolve({ data: [], error: null }),
    activeTab === 'audit'
      ? supabase
          .from('audit_logs')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(50)
      : Promise.resolve({ data: [], error: null }),
  ]);

  const reports = (reportsRes.data ?? []) as Array<{
    id: string;
    target_type: string;
    target_id: string;
    reason: string;
    details: string | null;
    status: string;
    resolution_notes: string | null;
    created_at: string;
  }>;

  const sellers = (sellersRes.data ?? []) as Array<{
    id: string;
    store_name: string;
    store_slug: string;
    seller_type: string;
    city: string;
    state: string;
    status: string;
    verification_status: string;
    is_featured: boolean;
  }>;

  const products = (productsRes.data ?? []) as Array<{
    id: string;
    title: string;
    status: string;
    price_kobo: number;
    stock_quantity: number;
    is_featured: boolean;
    location_city: string;
    location_state: string;
    seller_profiles: { store_name: string; store_slug: string } | null;
  }>;

  const users = (profilesRes.data ?? []) as Array<{
    id: string;
    full_name: string | null;
    city: string | null;
    state: string | null;
    is_suspended: boolean;
    suspension_reason: string | null;
    created_at: string;
  }>;

  const roleMap = new Map<string, string[]>();
  for (const r of (rolesRes.data ?? []) as Array<{ user_id: string; role: string }>) {
    const existing = roleMap.get(r.user_id) ?? [];
    existing.push(r.role);
    roleMap.set(r.user_id, existing);
  }

  const auditLogs = (auditRes.data ?? []) as Array<{
    id: string;
    action: string;
    target_type: string;
    target_id: string | null;
    actor_id: string | null;
    created_at: string;
  }>;

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 space-y-6">
      <div>
        <span className="inline-block rounded-full bg-tint px-3 py-1 text-xs font-medium text-accent">
          Admin console
        </span>
        <h1 className="mt-2 font-heading text-3xl font-bold text-ink">
          Moderation dashboard
        </h1>
        <p className="mt-1 text-sm text-fyser-muted">
          Review community reports, verify sellers, moderate listings, and manage accounts.
        </p>
      </div>

      {/* Tabs */}
      <nav aria-label="Admin sections" className="flex flex-wrap gap-2 border-b border-fyser-border pb-4">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <Link
              key={tab.id}
              href={`/admin?tab=${tab.id}`}
              className={`btn-pill px-4 py-2 text-sm ${
                isActive ? 'btn-primary' : 'btn-secondary'
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>

      {/* Reports Tab */}
      {activeTab === 'reports' && (
        <section className="space-y-4">
          {reports.length === 0 ? (
            <div className="card-fyser p-8 text-center text-sm text-fyser-muted">
              No reports found.
            </div>
          ) : (
            reports.map((report) => (
              <div
                key={report.id}
                className="card-fyser p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start"
              >
                <div className="lg:col-span-7 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-tint-warm px-2.5 py-0.5 text-xs font-medium text-ink capitalize">
                      {report.status}
                    </span>
                    <span className="rounded-full bg-[#F4F0E8] px-2.5 py-0.5 text-xs font-medium text-ink capitalize">
                      {report.target_type} · {report.reason.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-xs text-fyser-muted">
                    Target ID: <code>{report.target_id}</code> · Submitted{' '}
                    {new Date(report.created_at).toLocaleString()}
                  </p>
                  {report.details && (
                    <p className="text-sm text-ink">{report.details}</p>
                  )}
                  {report.resolution_notes && (
                    <p className="text-xs text-accent">
                      Notes: {report.resolution_notes}
                    </p>
                  )}
                </div>
                <div className="lg:col-span-5">
                  <ReportModerationRowActions
                    reportId={report.id}
                    currentStatus={report.status}
                  />
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {/* Sellers Tab */}
      {activeTab === 'sellers' && (
        <section className="space-y-4">
          {sellers.length === 0 ? (
            <div className="card-fyser p-8 text-center text-sm text-fyser-muted">
              No seller stores found.
            </div>
          ) : (
            sellers.map((seller) => (
              <div
                key={seller.id}
                className="card-fyser p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start"
              >
                <div className="lg:col-span-7 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-tint px-2.5 py-0.5 text-xs font-medium text-accent capitalize">
                      {seller.verification_status}
                    </span>
                    <span className="rounded-full bg-tint-warm px-2.5 py-0.5 text-xs font-medium text-ink capitalize">
                      {seller.status}
                    </span>
                    {seller.is_featured && (
                      <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-ground">
                        Featured
                      </span>
                    )}
                  </div>
                  <h2 className="font-heading text-lg font-bold text-ink">
                    <Link
                      href={`/store/${encodeURIComponent(seller.store_slug)}`}
                      className="hover:text-accent hover:underline"
                    >
                      {seller.store_name}
                    </Link>
                  </h2>
                  <p className="text-xs text-fyser-muted capitalize">
                    {seller.seller_type} · {seller.city}, {seller.state} · /store/
                    {seller.store_slug}
                  </p>
                </div>
                <div className="lg:col-span-5">
                  <SellerModerationControls
                    sellerId={seller.id}
                    currentStatus={seller.status}
                    currentVerification={seller.verification_status}
                    isFeatured={seller.is_featured}
                  />
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {/* Products Tab */}
      {activeTab === 'products' && (
        <section className="space-y-4">
          {products.length === 0 ? (
            <div className="card-fyser p-8 text-center text-sm text-fyser-muted">
              No products found.
            </div>
          ) : (
            products.map((product) => (
              <div
                key={product.id}
                className="card-fyser p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start"
              >
                <div className="lg:col-span-7 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-tint-warm px-2.5 py-0.5 text-xs font-medium text-ink capitalize">
                      {product.status}
                    </span>
                    {product.is_featured && (
                      <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-ground">
                        Featured
                      </span>
                    )}
                  </div>
                  <h2 className="font-heading text-base font-bold text-ink">
                    <Link
                      href={`/product/${product.id}`}
                      className="hover:text-accent hover:underline"
                    >
                      {product.title}
                    </Link>
                  </h2>
                  <p className="text-xs text-fyser-muted">
                    {formatKoboToNaira(product.price_kobo)} · {product.stock_quantity} in
                    stock · {product.seller_profiles?.store_name ?? 'Seller'} ·{' '}
                    {product.location_city}, {product.location_state}
                  </p>
                </div>
                <div className="lg:col-span-5">
                  <ProductModerationControls
                    productId={product.id}
                    currentStatus={product.status}
                    isFeatured={product.is_featured}
                  />
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <section className="space-y-4">
          {users.length === 0 ? (
            <div className="card-fyser p-8 text-center text-sm text-fyser-muted">
              No user profiles found.
            </div>
          ) : (
            users.map((profile) => {
              const roles = roleMap.get(profile.id) ?? [];
              const isAdminUser = roles.includes('admin');
              return (
                <div
                  key={profile.id}
                  className="card-fyser p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start"
                >
                  <div className="lg:col-span-7 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {profile.is_suspended && (
                        <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-800">
                          Suspended
                        </span>
                      )}
                      {roles.map((r) => (
                        <span
                          key={r}
                          className="rounded-full bg-tint px-2.5 py-0.5 text-xs font-medium text-accent capitalize"
                        >
                          {r}
                        </span>
                      ))}
                    </div>
                    <h2 className="font-heading text-base font-semibold text-ink">
                      {profile.full_name || 'Unnamed user'}
                    </h2>
                    <p className="text-xs text-fyser-muted">
                      ID: <code>{profile.id}</code>
                      {profile.city || profile.state
                        ? ` · ${profile.city ?? ''} ${profile.state ?? ''}`
                        : ''}
                    </p>
                    {profile.suspension_reason && (
                      <p className="text-xs text-red-700">
                        Suspension reason: {profile.suspension_reason}
                      </p>
                    )}
                  </div>
                  <div className="lg:col-span-5">
                    <UserModerationControls
                      userId={profile.id}
                      isSuspended={profile.is_suspended}
                      isAdminUser={isAdminUser}
                    />
                  </div>
                </div>
              );
            })
          )}
        </section>
      )}

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {TABS.filter((t) => t.id !== 'overview').map((t) => (
            <Link
              key={t.id}
              href={`/admin?tab=${t.id}`}
              className="card-fyser p-6 hover:border-accent transition-colors"
            >
              <h2 className="font-heading text-lg font-bold text-ink">
                {t.label}
              </h2>
              <p className="mt-1 text-xs text-fyser-muted">
                Open {t.label.toLowerCase()} moderation queue →
              </p>
            </Link>
          ))}
        </section>
      )}

      {/* Orders Tab */}
      {activeTab === 'orders' && (
        <section className="space-y-4">
          {(ordersRes.data ?? []).length === 0 ? (
            <div className="card-fyser p-8 text-center text-sm text-fyser-muted">
              No orders found.
            </div>
          ) : (
            (ordersRes.data ?? []).map((order) => (
              <div
                key={order.id}
                className="card-fyser p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start"
              >
                <div className="lg:col-span-7 space-y-1">
                  <p className="font-heading text-base font-bold text-ink">
                    {order.order_number} ·{' '}
                    <span className="capitalize">
                      {order.status.replace(/_/g, ' ')}
                    </span>
                  </p>
                  <p className="text-xs text-fyser-muted">
                    {formatKoboToNaira(order.total_kobo)} · {order.city},{' '}
                    {order.state} ·{' '}
                    {new Date(order.placed_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="lg:col-span-5">
                  <AdminOrderControls
                    orderId={order.id}
                    currentStatus={order.status}
                  />
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {/* Advert Requests Tab */}
      {activeTab === 'adverts' && (
        <section className="space-y-4">
          {(advertsRes.data ?? []).length === 0 ? (
            <div className="card-fyser p-8 text-center text-sm text-fyser-muted">
              No advert requests yet.
            </div>
          ) : (
            (advertsRes.data ?? []).map((ad) => (
              <div
                key={ad.id}
                className="card-fyser p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start"
              >
                <div className="lg:col-span-7 space-y-1">
                  <div className="flex items-center gap-2">
                    <h2 className="font-heading text-base font-bold text-ink">
                      {ad.title}
                    </h2>
                    <span className="rounded-full bg-tint-warm px-2.5 py-0.5 text-xs font-medium capitalize text-ink">
                      {ad.status}
                    </span>
                  </div>
                  {ad.message && (
                    <p className="text-sm text-fyser-muted">{ad.message}</p>
                  )}
                  <p className="text-xs text-fyser-muted">
                    Window: {ad.requested_start ?? 'Flexible'} →{' '}
                    {ad.requested_end ?? 'Flexible'}
                  </p>
                </div>
                <div className="lg:col-span-5">
                  <AdminAdvertReviewControls id={ad.id} />
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {/* Audit Logs Tab */}
      {activeTab === 'audit' && (
        <section className="space-y-3">
          {auditLogs.length === 0 ? (
            <div className="card-fyser p-8 text-center text-sm text-fyser-muted">
              No audit log entries yet.
            </div>
          ) : (
            auditLogs.map((log) => (
              <div
                key={log.id}
                className="card-fyser p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div>
                  <span className="font-semibold text-ink">{log.action}</span>{' '}
                  <span className="text-fyser-muted">
                    on {log.target_type} ({log.target_id ?? 'n/a'})
                  </span>
                </div>
                <span className="text-fyser-muted">
                  {new Date(log.created_at).toLocaleString()}
                </span>
              </div>
            ))
          )}
        </section>
      )}
    </main>
  );
}
