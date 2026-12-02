import type { Metadata } from 'next';
import { MessageSquare } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUser } from '@/lib/supabase/user';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Messages — FYSER',
  description: 'Your buyer and seller conversations on FYSER.',
};

interface ConversationSummary {
  id: string;
  product_id: string | null;
  product_title: string | null;
  role: 'buyer' | 'seller';
  other_name: string;
  last_message_at: string;
  last_message: string | null;
  unread: number;
}

export default async function MessagesInboxPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login?next=/messages');
  }

  const supabase = await createClient();
  const { data } = await supabase.rpc('my_conversations');
  const conversations = (Array.isArray(data) ? data : []) as unknown as ConversationSummary[];

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold text-ink">Messages</h1>
          <p className="mt-1 text-sm text-fyser-muted">
            Conversations with buyers and sellers.
          </p>
        </div>
        <Link href="/shop" className="btn-pill btn-secondary text-sm">
          Browse shop
        </Link>
      </div>

      {conversations.length === 0 ? (
        <div className="card-fyser p-10 text-center">
          <MessageSquare className="mx-auto h-10 w-10 text-fyser-muted" />
          <h2 className="mt-4 font-heading text-xl font-bold text-ink">
            No conversations yet
          </h2>
          <p className="mt-2 text-sm text-fyser-muted">
            Tap &ldquo;Message seller&rdquo; on any product page to ask a question.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {conversations.map((conv) => (
            <Link
              key={conv.id}
              href={`/messages/${conv.id}`}
              className="card-fyser p-5 flex items-start justify-between gap-4 hover:border-accent transition-colors block"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-heading text-base font-bold text-ink">
                    {conv.other_name}
                  </span>
                  <span className="rounded-full bg-tint-warm px-2.5 py-0.5 text-[11px] font-medium capitalize text-ink">
                    {conv.role}
                  </span>
                  {conv.unread > 0 && (
                    <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-semibold text-ground">
                      {conv.unread} new
                    </span>
                  )}
                </div>
                {conv.product_title && (
                  <p className="text-xs font-medium text-accent line-clamp-1">
                    Re: {conv.product_title}
                  </p>
                )}
                {conv.last_message && (
                  <p className="text-sm text-fyser-muted line-clamp-1">
                    {conv.last_message}
                  </p>
                )}
              </div>
              <span className="text-xs text-fyser-muted shrink-0">
                {new Date(conv.last_message_at).toLocaleDateString()}
              </span>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
