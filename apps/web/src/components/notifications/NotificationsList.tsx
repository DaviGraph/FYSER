'use client';

import { Bell, CheckCheck } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { NotificationRow } from '@/types/database.types';

export function NotificationsList({
  initialNotifications,
}: {
  initialNotifications: NotificationRow[];
}) {
  const router = useRouter();
  const [items, setItems] = useState(initialNotifications);
  const [isPending, startTransition] = useTransition();

  const unreadCount = items.filter((n) => !n.read_at).length;

  function markAllRead() {
    startTransition(async () => {
      const supabase = createClient();
      const { error } = await supabase.rpc('mark_notifications_read', {
        p_ids: undefined,
      });
      if (!error) {
        const now = new Date().toISOString();
        setItems((prev) =>
          prev.map((n) => (n.read_at ? n : { ...n, read_at: now })),
        );
        router.refresh();
      }
    });
  }

  function markOneRead(id: string) {
    startTransition(async () => {
      const supabase = createClient();
      const { error } = await supabase.rpc('mark_notifications_read', {
        p_ids: [id],
      });
      if (!error) {
        const now = new Date().toISOString();
        setItems((prev) =>
          prev.map((n) => (n.id === id ? { ...n, read_at: now } : n)),
        );
        router.refresh();
      }
    });
  }

  if (items.length === 0) {
    return (
      <div className="card-fyser p-10 text-center">
        <Bell className="mx-auto h-10 w-10 text-fyser-muted" />
        <h2 className="mt-4 font-heading text-xl font-bold text-ink">
          No notifications yet
        </h2>
        <p className="mt-2 text-sm text-fyser-muted">
          Order updates, messages, and reviews will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {unreadCount > 0 && (
        <div className="flex justify-end">
          <button
            type="button"
            disabled={isPending}
            onClick={markAllRead}
            className="btn-pill btn-secondary text-xs"
          >
            <CheckCheck className="h-4 w-4 mr-1.5" />
            Mark all as read ({unreadCount})
          </button>
        </div>
      )}

      <div className="space-y-3">
        {items.map((n) => {
          const isUnread = !n.read_at;
          return (
            <div
              key={n.id}
              className={`card-fyser p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                isUnread ? 'border-accent/60 bg-tint/25' : ''
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {isUnread && (
                    <span
                      aria-label="Unread"
                      className="h-2 w-2 rounded-full bg-accent shrink-0"
                    />
                  )}
                  <p className="font-heading text-base font-semibold text-ink">
                    {n.title}
                  </p>
                </div>
                {n.body && (
                  <p className="text-sm text-fyser-muted">{n.body}</p>
                )}
                <p className="text-xs text-fyser-muted">
                  {new Date(n.created_at).toLocaleString()}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {n.link && (
                  <Link
                    href={n.link}
                    className="btn-pill btn-secondary px-4 text-xs"
                  >
                    Open
                  </Link>
                )}
                {isUnread && (
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => markOneRead(n.id)}
                    className="btn-pill btn-primary px-4 text-xs"
                  >
                    Mark read
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
