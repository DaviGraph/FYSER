import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { NotificationsList } from '@/components/notifications/NotificationsList';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUser } from '@/lib/supabase/user';
import type { NotificationRow } from '@/types/database.types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Notifications — FYSER',
  description: 'View your FYSER Marketplace notifications.',
};

export default async function NotificationsPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login?next=/notifications');
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(50);

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold text-ink">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-fyser-muted">
            Stay up to date on your orders, messages, and store activity.
          </p>
        </div>
        <Link href="/account" className="btn-pill btn-secondary text-sm">
          ← Account
        </Link>
      </div>

      <NotificationsList
        initialNotifications={(data ?? []) as NotificationRow[]}
      />
    </main>
  );
}
