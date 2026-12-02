'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import {
  resolveReportAction,
  reviewAdvertRequestAction,
  setAdminOrderStatusAction,
  setProductModerationAction,
  setSellerModerationAction,
  setUserRoleAction,
  setUserSuspensionAction,
} from '@/lib/admin/actions';

export function ReportModerationRowActions({
  reportId,
  currentStatus,
}: {
  reportId: string;
  currentStatus: string;
}) {
  const router = useRouter();
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function updateStatus(nextStatus: 'reviewing' | 'resolved' | 'dismissed') {
    setError(null);
    setMessage(null);
    startTransition(async () => {
      const res = await resolveReportAction({
        reportId,
        status: nextStatus,
        notes,
      });
      if (res.error) {
        setError(res.error);
        return;
      }
      setMessage(`Marked ${nextStatus}`);
      router.refresh();
    });
  }

  return (
    <div className="space-y-2">
      <input
        type="text"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Resolution notes (optional)"
        className="w-full rounded-xl border border-fyser-border bg-ground px-3 py-1.5 text-xs text-ink placeholder:text-fyser-muted focus:border-accent focus:outline-none"
      />
      <div className="flex flex-wrap gap-2">
        {currentStatus === 'open' && (
          <button
            type="button"
            disabled={isPending}
            onClick={() => updateStatus('reviewing')}
            className="btn-pill btn-secondary px-3 py-1 text-xs disabled:opacity-60"
          >
            Reviewing
          </button>
        )}
        {currentStatus !== 'resolved' && (
          <button
            type="button"
            disabled={isPending}
            onClick={() => updateStatus('resolved')}
            className="btn-pill btn-primary px-3 py-1 text-xs disabled:opacity-60"
          >
            Resolve
          </button>
        )}
        {currentStatus !== 'dismissed' && (
          <button
            type="button"
            disabled={isPending}
            onClick={() => updateStatus('dismissed')}
            className="btn-pill btn-secondary px-3 py-1 text-xs disabled:opacity-60"
          >
            Dismiss
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="text-xs text-red-700">
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="text-xs text-accent">
          {message}
        </p>
      )}
    </div>
  );
}

export function SellerModerationControls({
  sellerId,
  currentStatus,
  currentVerification,
  isFeatured,
}: {
  sellerId: string;
  currentStatus: string;
  currentVerification: string;
  isFeatured: boolean;
}) {
  const router = useRouter();
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function runUpdate(payload: Parameters<typeof setSellerModerationAction>[0]) {
    setError(null);
    startTransition(async () => {
      const res = await setSellerModerationAction(payload);
      if (res.error) {
        setError(res.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {currentVerification !== 'verified' && (
          <button
            type="button"
            disabled={isPending}
            onClick={() =>
              runUpdate({ sellerId, verificationStatus: 'verified' })
            }
            className="btn-pill btn-primary px-3 py-1 text-xs disabled:opacity-60"
          >
            Verify
          </button>
        )}
        {currentVerification !== 'rejected' && (
          <button
            type="button"
            disabled={isPending}
            onClick={() =>
              runUpdate({
                sellerId,
                verificationStatus: 'rejected',
                rejectionReason: reason,
              })
            }
            className="btn-pill btn-secondary px-3 py-1 text-xs disabled:opacity-60"
          >
            Reject
          </button>
        )}
        <button
          type="button"
          disabled={isPending}
          onClick={() => runUpdate({ sellerId, isFeatured: !isFeatured })}
          className="btn-pill btn-secondary px-3 py-1 text-xs disabled:opacity-60"
        >
          {isFeatured ? 'Unfeature' : 'Feature'}
        </button>
        <button
          type="button"
          disabled={isPending}
          onClick={() =>
            runUpdate({
              sellerId,
              status: currentStatus === 'active' ? 'suspended' : 'active',
            })
          }
          className="btn-pill btn-secondary px-3 py-1 text-xs disabled:opacity-60"
        >
          {currentStatus === 'active' ? 'Suspend' : 'Activate'}
        </button>
      </div>
      <input
        type="text"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder="Rejection reason (optional)"
        className="w-full rounded-xl border border-fyser-border bg-ground px-3 py-1.5 text-xs text-ink placeholder:text-fyser-muted focus:border-accent focus:outline-none"
      />
      {error && (
        <p role="alert" className="text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

export function AdminOrderControls({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: string;
}) {
  const router = useRouter();
  const [status, setStatus] = useState(currentStatus);
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <select
          aria-label="Order status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="min-h-[44px] rounded-xl border border-fyser-border bg-ground px-3 text-xs text-ink"
        >
          {[
            'pending_payment',
            'paid',
            'processing',
            'shipped',
            'delivered',
            'completed',
            'cancelled',
            'refund_pending',
            'refunded',
          ].map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, ' ')}
            </option>
          ))}
        </select>
        <button
          type="button"
          disabled={isPending}
          onClick={() => {
            setError(null);
            startTransition(async () => {
              const res = await setAdminOrderStatusAction({
                orderId,
                status,
                note,
              });
              if (res.error) setError(res.error);
              else router.refresh();
            });
          }}
          className="btn-pill btn-primary px-4 text-xs"
        >
          Update
        </button>
      </div>
      <input
        type="text"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Admin note (optional)"
        className="w-full min-h-[44px] rounded-xl border border-fyser-border bg-ground px-3 text-xs text-ink"
      />
      {error && <p className="text-xs text-red-700">{error}</p>}
    </div>
  );
}

export function AdminAdvertReviewControls({ id }: { id: string }) {
  const router = useRouter();
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function decide(decision: 'approved' | 'rejected') {
    setError(null);
    startTransition(async () => {
      const res = await reviewAdvertRequestAction({ id, decision, note });
      if (res.error) setError(res.error);
      else router.refresh();
    });
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={isPending}
          onClick={() => decide('approved')}
          className="btn-pill btn-primary px-4 text-xs"
        >
          Approve
        </button>
        <button
          type="button"
          disabled={isPending}
          onClick={() => decide('rejected')}
          className="btn-pill btn-secondary px-4 text-xs text-red-700 border-red-200"
        >
          Reject
        </button>
      </div>
      <input
        type="text"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Review note (optional)"
        className="w-full min-h-[44px] rounded-xl border border-fyser-border bg-ground px-3 text-xs text-ink"
      />
      {error && <p className="text-xs text-red-700">{error}</p>}
    </div>
  );
}

export function ProductModerationControls({
  productId,
  currentStatus,
  isFeatured,
}: {
  productId: string;
  currentStatus: string;
  isFeatured: boolean;
}) {
  const router = useRouter();
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function runUpdate(payload: Parameters<typeof setProductModerationAction>[0]) {
    setError(null);
    startTransition(async () => {
      const res = await setProductModerationAction(payload);
      if (res.error) {
        setError(res.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={isPending}
          onClick={() => runUpdate({ productId, isFeatured: !isFeatured })}
          className="btn-pill btn-secondary px-3 py-1 text-xs disabled:opacity-60"
        >
          {isFeatured ? 'Unfeature' : 'Feature'}
        </button>
        {currentStatus !== 'removed' ? (
          <button
            type="button"
            disabled={isPending}
            onClick={() =>
              runUpdate({ productId, status: 'removed', reason })
            }
            className="btn-pill btn-secondary px-3 py-1 text-xs text-red-700 border-red-200 hover:bg-red-50 disabled:opacity-60"
          >
            Remove
          </button>
        ) : (
          <button
            type="button"
            disabled={isPending}
            onClick={() => runUpdate({ productId, status: 'active' })}
            className="btn-pill btn-primary px-3 py-1 text-xs disabled:opacity-60"
          >
            Restore active
          </button>
        )}
      </div>
      <input
        type="text"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder="Removal reason (optional)"
        className="w-full rounded-xl border border-fyser-border bg-ground px-3 py-1.5 text-xs text-ink placeholder:text-fyser-muted focus:border-accent focus:outline-none"
      />
      {error && (
        <p role="alert" className="text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

export function AdminOrderControls({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: string;
}) {
  const router = useRouter();
  const [status, setStatus] = useState(currentStatus);
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <select
          aria-label="Order status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="min-h-[44px] rounded-xl border border-fyser-border bg-ground px-3 text-xs text-ink"
        >
          {[
            'pending_payment',
            'paid',
            'processing',
            'shipped',
            'delivered',
            'completed',
            'cancelled',
            'refund_pending',
            'refunded',
          ].map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, ' ')}
            </option>
          ))}
        </select>
        <button
          type="button"
          disabled={isPending}
          onClick={() => {
            setError(null);
            startTransition(async () => {
              const res = await setAdminOrderStatusAction({
                orderId,
                status,
                note,
              });
              if (res.error) setError(res.error);
              else router.refresh();
            });
          }}
          className="btn-pill btn-primary px-4 text-xs"
        >
          Update
        </button>
      </div>
      <input
        type="text"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Admin note (optional)"
        className="w-full min-h-[44px] rounded-xl border border-fyser-border bg-ground px-3 text-xs text-ink"
      />
      {error && <p className="text-xs text-red-700">{error}</p>}
    </div>
  );
}

export function AdminAdvertReviewControls({ id }: { id: string }) {
  const router = useRouter();
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function decide(decision: 'approved' | 'rejected') {
    setError(null);
    startTransition(async () => {
      const res = await reviewAdvertRequestAction({ id, decision, note });
      if (res.error) setError(res.error);
      else router.refresh();
    });
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={isPending}
          onClick={() => decide('approved')}
          className="btn-pill btn-primary px-4 text-xs"
        >
          Approve
        </button>
        <button
          type="button"
          disabled={isPending}
          onClick={() => decide('rejected')}
          className="btn-pill btn-secondary px-4 text-xs text-red-700 border-red-200"
        >
          Reject
        </button>
      </div>
      <input
        type="text"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Review note (optional)"
        className="w-full min-h-[44px] rounded-xl border border-fyser-border bg-ground px-3 text-xs text-ink"
      />
      {error && <p className="text-xs text-red-700">{error}</p>}
    </div>
  );
}

export function UserModerationControls({
  userId,
  isSuspended,
  isAdminUser,
}: {
  userId: string;
  isSuspended: boolean;
  isAdminUser: boolean;
}) {
  const router = useRouter();
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSuspendToggle() {
    setError(null);
    startTransition(async () => {
      const res = await setUserSuspensionAction({
        userId,
        suspend: !isSuspended,
        reason,
      });
      if (res.error) {
        setError(res.error);
        return;
      }
      router.refresh();
    });
  }

  function handleAdminRoleToggle() {
    setError(null);
    startTransition(async () => {
      const res = await setUserRoleAction({
        userId,
        role: 'admin',
        grant: !isAdminUser,
      });
      if (res.error) {
        setError(res.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={isPending}
          onClick={handleSuspendToggle}
          className="btn-pill btn-secondary px-3 py-1 text-xs disabled:opacity-60"
        >
          {isSuspended ? 'Unsuspend' : 'Suspend'}
        </button>
        <button
          type="button"
          disabled={isPending}
          onClick={handleAdminRoleToggle}
          className="btn-pill btn-secondary px-3 py-1 text-xs disabled:opacity-60"
        >
          {isAdminUser ? 'Revoke admin' : 'Grant admin'}
        </button>
      </div>
      {!isSuspended && (
        <input
          type="text"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Suspension reason (optional)"
          className="w-full rounded-xl border border-fyser-border bg-ground px-3 py-1.5 text-xs text-ink placeholder:text-fyser-muted focus:border-accent focus:outline-none"
        />
      )}
      {error && (
        <p role="alert" className="text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

export function AdminOrderControls({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: string;
}) {
  const router = useRouter();
  const [status, setStatus] = useState(currentStatus);
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <select
          aria-label="Order status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="min-h-[44px] rounded-xl border border-fyser-border bg-ground px-3 text-xs text-ink"
        >
          {[
            'pending_payment',
            'paid',
            'processing',
            'shipped',
            'delivered',
            'completed',
            'cancelled',
            'refund_pending',
            'refunded',
          ].map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, ' ')}
            </option>
          ))}
        </select>
        <button
          type="button"
          disabled={isPending}
          onClick={() => {
            setError(null);
            startTransition(async () => {
              const res = await setAdminOrderStatusAction({
                orderId,
                status,
                note,
              });
              if (res.error) setError(res.error);
              else router.refresh();
            });
          }}
          className="btn-pill btn-primary px-4 text-xs"
        >
          Update
        </button>
      </div>
      <input
        type="text"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Admin note (optional)"
        className="w-full min-h-[44px] rounded-xl border border-fyser-border bg-ground px-3 text-xs text-ink"
      />
      {error && <p className="text-xs text-red-700">{error}</p>}
    </div>
  );
}

export function AdminAdvertReviewControls({ id }: { id: string }) {
  const router = useRouter();
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function decide(decision: 'approved' | 'rejected') {
    setError(null);
    startTransition(async () => {
      const res = await reviewAdvertRequestAction({ id, decision, note });
      if (res.error) setError(res.error);
      else router.refresh();
    });
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={isPending}
          onClick={() => decide('approved')}
          className="btn-pill btn-primary px-4 text-xs"
        >
          Approve
        </button>
        <button
          type="button"
          disabled={isPending}
          onClick={() => decide('rejected')}
          className="btn-pill btn-secondary px-4 text-xs text-red-700 border-red-200"
        >
          Reject
        </button>
      </div>
      <input
        type="text"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Review note (optional)"
        className="w-full min-h-[44px] rounded-xl border border-fyser-border bg-ground px-3 text-xs text-ink"
      />
      {error && <p className="text-xs text-red-700">{error}</p>}
    </div>
  );
}
