'use client';

import { RefreshCw, Send } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/client';

const messageSchema = z
  .string()
  .trim()
  .min(1, 'Enter a message.')
  .max(2000, 'Message must be 2000 characters or less.');

export interface ThreadMessage {
  id: string;
  sender_id: string;
  body: string;
  created_at: string;
}

export function MessageThread({
  conversationId,
  currentUserId,
  initialMessages,
}: {
  conversationId: string;
  currentUserId: string;
  initialMessages: ThreadMessage[];
}) {
  const [messages, setMessages] = useState<ThreadMessage[]>(initialMessages);
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLatest = useCallback(async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from('messages')
      .select('id, sender_id, body, created_at')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true })
      .limit(200);
    if (data) {
      setMessages(data);
      await supabase.rpc('mark_conversation_read', {
        p_conversation_id: conversationId,
      });
    }
  }, [conversationId]);

  useEffect(() => {
    const supabase = createClient();
    supabase.rpc('mark_conversation_read', {
      p_conversation_id: conversationId,
    });

    const interval = setInterval(() => {
      void fetchLatest();
    }, 20000);

    return () => clearInterval(interval);
  }, [conversationId, fetchLatest]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const parsed = messageSchema.safeParse(body);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid message.');
      return;
    }

    setSending(true);
    const supabase = createClient();
    const { data, error: rpcError } = await supabase.rpc('send_message', {
      p_conversation_id: conversationId,
      p_body: parsed.data,
    });

    if (rpcError || !data) {
      setError(rpcError?.message ?? 'Could not send message.');
      setSending(false);
      return;
    }

    const inserted = data as ThreadMessage;
    setMessages((prev) =>
      prev.some((m) => m.id === inserted.id) ? prev : [...prev, inserted],
    );
    setBody('');
    setSending(false);
  }

  return (
    <div className="card-fyser flex flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-fyser-border px-5 py-3 bg-ground/60">
        <p className="text-xs text-fyser-muted">
          Auto-refreshes every 20 seconds
        </p>
        <button
          type="button"
          onClick={() => void fetchLatest()}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      <div className="p-5 space-y-3 max-h-[520px] overflow-y-auto bg-ground/30">
        {messages.length === 0 ? (
          <p className="text-center text-sm text-fyser-muted py-8">
            No messages yet. Say hello!
          </p>
        ) : (
          messages.map((msg) => {
            const isMine = msg.sender_id === currentUserId;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  isMine ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap ${
                    isMine
                      ? 'bg-accent text-ground'
                      : 'bg-white border border-fyser-border text-ink'
                  }`}
                >
                  {msg.body}
                </div>
                <span className="mt-1 text-[11px] text-fyser-muted">
                  {new Date(msg.created_at).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            );
          })
        )}
      </div>

      <form
        onSubmit={handleSend}
        className="border-t border-fyser-border p-4 bg-white space-y-2"
      >
        {error && (
          <p role="alert" className="text-xs text-red-700">
            {error}
          </p>
        )}
        <div className="flex items-center gap-2">
          <label htmlFor="chat-body" className="sr-only">
            Message
          </label>
          <input
            id="chat-body"
            type="text"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write a message..."
            maxLength={2000}
            className="flex-1 min-h-[44px] rounded-full border border-fyser-border bg-ground px-4 text-sm text-ink"
          />
          <button
            type="submit"
            disabled={sending}
            aria-label="Send message"
            className="btn-pill btn-primary px-5 text-sm disabled:opacity-60"
          >
            <Send className="h-4 w-4 mr-1.5" />
            Send
          </button>
        </div>
      </form>
    </div>
  );
}
