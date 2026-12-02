'use client';

import { Archive, Pencil, Send } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { archiveProductAction, publishProductAction } from '@/lib/sell/actions';

interface SellerProductActionsProps {
  productId: string;
  status: string;
}

export function SellerProductActions({
  productId,
  status,
}: SellerProductActionsProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handlePublish() {
    setError(null);
    setMessage(null);
    startTransition(async () => {
      const res = await publishProductAction(productId);
      if (res.error) {
        setError(res.error);
        return;
      }
      setMessage('Published');
      router.refresh();
    });
  }

  function handleArchive() {
    setError(null);
    setMessage(null);
    startTransition(async () => {
      const res = await archiveProductAction(productId);
      if (res.error) {
        setError(res.error);
        return;
      }
      setMessage('Archived');
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col items-start sm:items-end gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href={`/sell/${productId}/edit`}
          className="btn-pill btn-secondary gap-1.5 px-3.5 py-1.5 text-xs"
        >
          <Pencil className="h-3.5 w-3.5" />
          <span>Edit</span>
        </Link>

        {(status === 'draft' || status === 'archived') && (
          <button
            type="button"
            onClick={handlePublish}
            disabled={isPending}
            className="btn-pill btn-primary gap-1.5 px-3.5 py-1.5 text-xs disabled:opacity-60"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{isPending ? 'Publishing...' : 'Publish'}</span>
          </button>
        )}

        {(status === 'active' || status === 'draft') && (
          <button
            type="button"
            onClick={handleArchive}
            disabled={isPending}
            className="btn-pill btn-secondary gap-1.5 px-3.5 py-1.5 text-xs disabled:opacity-60"
          >
            <Archive className="h-3.5 w-3.5" />
            <span>{isPending ? 'Archiving...' : 'Archive'}</span>
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className="text-xs text-red-700 sm:text-right max-w-xs">
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="text-xs text-accent sm:text-right">
          {message}
        </p>
      )}
    </div>
  );
}
