import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import {
  MessageThread,
  type ThreadMessage,
} from '@/components/messages/MessageThread';
import { isValidUuid } from '@/lib/api/marketplace';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUser } from '@/lib/supabase/user';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Conversation — FYSER',
  description: 'Buyer–seller message thread on FYSER.',
};

export default async function MessageThreadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!isValidUuid(id)) notFound();

  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?next=/messages/${id}`);
  }

  const supabase = await createClient();
  const { data: conversation } = await supabase
    .from('conversations')
    .select('id, product_id, buyer_id, seller_id')
    .eq('id', id)
    .maybeSingle();

  if (
    !conversation ||
    (conversation.buyer_id !== user.id && conversation.seller_id !== user.id)
  ) {
    notFound();
  }

  const [messagesRes, productRes] = await Promise.all([
    supabase
      .from('messages')
      .select('id, sender_id, body, created_at')
      .eq('conversation_id', conversation.id)
      .order('created_at', { ascending: true })
      .limit(200),
    conversation.product_id
      ? supabase
          .from('public_products')
          .select('id, title')
          .eq('id', conversation.product_id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-ink">
            Conversation
          </h1>
          {productRes.data && (
            <p className="mt-1 text-sm text-fyser-muted">
              About{' '}
              <Link
                href={`/product/${productRes.data.id}`}
                className="font-medium text-accent hover:underline"
              >
                {productRes.data.title}
              </Link>
            </p>
          )}
        </div>
        <Link href="/messages" className="btn-pill btn-secondary text-sm">
          ← All messages
        </Link>
      </div>

      <MessageThread
        conversationId={conversation.id}
        currentUserId={user.id}
        initialMessages={(messagesRes.data ?? []) as ThreadMessage[]}
      />
    </main>
  );
}
