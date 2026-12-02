import { Bell, MessageSquare } from 'lucide-react';
import Link from 'next/link';
import { NavbarCartLink } from '@/components/cart/NavbarCartLink';
import { signOutAction } from '@/lib/auth/actions';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUserContext } from '@/lib/supabase/user';

export async function Navbar() {
  const ctx = await getCurrentUserContext();
  const displayName = ctx?.profile?.full_name || ctx?.user.email || 'Account';

  let unreadNotifications = 0;
  let unreadMessages = 0;

  if (ctx) {
    const supabase = await createClient();
    const [notifRes, convRes] = await Promise.all([
      supabase
        .from('notifications')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', ctx.user.id)
        .is('read_at', null),
      supabase.rpc('my_conversations'),
    ]);

    unreadNotifications = notifRes.count ?? 0;
    const convs = Array.isArray(convRes.data)
      ? (convRes.data as Array<{ unread?: number }>)
      : [];
    unreadMessages = convs.reduce((sum, c) => sum + (c.unread ?? 0), 0);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-fyser-border bg-ground/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 gap-3">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="font-heading text-xl font-bold tracking-tight text-ink hover:text-accent transition-colors"
          >
            FYSER
          </Link>
          <nav className="hidden md:flex items-center gap-5 text-sm font-medium text-fyser-muted">
            <Link href="/shop" className="hover:text-ink transition-colors">
              Shop
            </Link>
            <Link href="/sell" className="hover:text-ink transition-colors">
              Sell
            </Link>
            {ctx && (
              <>
                <Link href="/orders" className="hover:text-ink transition-colors">
                  Orders
                </Link>
                <Link
                  href="/account/wishlist"
                  className="hover:text-ink transition-colors"
                >
                  Wishlist
                </Link>
              </>
            )}
            {ctx?.roles.includes('admin') && (
              <Link href="/admin" className="hover:text-ink transition-colors">
                Admin
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <NavbarCartLink />

          {ctx ? (
            <>
              <Link
                href="/messages"
                aria-label={`Messages${unreadMessages > 0 ? ` (${unreadMessages} unread)` : ''}`}
                className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-fyser-border bg-ground text-ink hover:bg-tint-warm/50 transition-colors"
              >
                <MessageSquare className="h-4 w-4" />
                {unreadMessages > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold text-ground">
                    {unreadMessages > 99 ? '99+' : unreadMessages}
                  </span>
                )}
              </Link>

              <Link
                href="/notifications"
                aria-label={`Notifications${unreadNotifications > 0 ? ` (${unreadNotifications} unread)` : ''}`}
                className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-fyser-border bg-ground text-ink hover:bg-tint-warm/50 transition-colors"
              >
                <Bell className="h-4 w-4" />
                {unreadNotifications > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold text-ground">
                    {unreadNotifications > 99 ? '99+' : unreadNotifications}
                  </span>
                )}
              </Link>

              <Link
                href="/account"
                className="hidden sm:inline-block max-w-[140px] truncate text-sm text-fyser-muted hover:text-ink transition-colors px-1"
              >
                {displayName}
              </Link>

              <form action={signOutAction}>
                <button
                  type="submit"
                  className="btn-pill btn-secondary px-4 py-1.5 text-sm"
                >
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="btn-pill btn-secondary px-4 py-1.5 text-sm"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className="btn-pill btn-primary px-4 py-1.5 text-sm"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
