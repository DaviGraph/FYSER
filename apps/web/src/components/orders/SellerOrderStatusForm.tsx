'use client';

import { Truck } from 'lucide-react';
import { useState, useTransition } from 'react';
import { sellerUpdateOrderStatusAction } from '@/lib/orders/actions';

type AllowedStatus = 'processing' | 'shipped' | 'delivered' | 'refund_pending';

function getAvailableTransitions(currentStatus: string): AllowedStatus[] {
  if (currentStatus === 'paid') {
    return ['processing', 'shipped', 'refund_pending'];
  }
  if (currentStatus === 'processing') {
    return ['shipped', 'refund_pending'];
  }
  if (currentStatus === 'shipped') {
    return ['delivered'];
  }
  return [];
}

export function SellerOrderStatusForm({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: string;
}) {
  const transitions = getAvailableTransitions(currentStatus);
  const [nextStatus, setNextStatus] = useState<AllowedStatus>(
    transitions[0] ?? 'processing',
  );
  const [courier, setCourier] = useState('');
  const [tracking, setTracking] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  if (transitions.length === 0) {
    return (
      <p className="text-xs text-fyser-muted">
        No seller status actions available for orders in{' '}
        <span className="font-semibold">{currentStatus.replace(/_/g, ' ')}</span>{' '}
        state.
      </p>
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      const res = await sellerUpdateOrderStatusAction({
        orderId,
        status: nextStatus,
        courier: nextStatus === 'shipped' ? courier : undefined,
        tracking: nextStatus === 'shipped' ? tracking : undefined,
      });
      if (res.error) {
        setError(res.error);
        return;
      }
      setSuccess('Order status updated.');
    });
  }

  return (
    <form onSubmit={handleSubmit} className="card-fyser p-5 space-y-4">
      <div className="flex items-center gap-2">
        <Truck className="h-4 w-4 text-accent" />
        <h2 className="font-heading text-base font-bold text-ink">
          Update fulfilment status
        </h2>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
        >
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-xl border border-emerald-200 bg-tint px-3 py-2 text-xs text-accent font-medium">
          {success}
        </div>
      )}

      <div>
        <label
          htmlFor="seller-next-status"
          className="block text-xs font-medium text-ink mb-1"
        >
          Next status
        </label>
        <select
          id="seller-next-status"
          value={nextStatus}
          onChange={(e) => setNextStatus(e.target.value as AllowedStatus)}
          className="w-full min-h-[44px] rounded-xl border border-fyser-border bg-ground px-3 text-sm text-ink capitalize"
        >
          {transitions.map((t) => (
            <option key={t} value={t}>
              {t.replace(/_/g, ' ')}
            </option>
          ))}
        </select>
      </div>

      {nextStatus === 'shipped' && (
        <>
          <div>
            <label
              htmlFor="seller-courier"
              className="block text-xs font-medium text-ink mb-1"
            >
              Courier or rider name (required)
            </label>
            <input
              id="seller-courier"
              type="text"
              required
              value={courier}
              onChange={(e) => setCourier(e.target.value)}
              placeholder="e.g. GIG Logistics, DHL, Dispatch Rider"
              className="w-full min-h-[44px] rounded-xl border border-fyser-border bg-ground px-3 text-sm text-ink"
            />
          </div>
          <div>
            <label
              htmlFor="seller-tracking"
              className="block text-xs font-medium text-ink mb-1"
            >
              Tracking number or note (optional)
            </label>
            <input
              id="seller-tracking"
              type="text"
              value={tracking}
              onChange={(e) => setTracking(e.target.value)}
              placeholder="Waybill or rider phone"
              className="w-full min-h-[44px] rounded-xl border border-fyser-border bg-ground px-3 text-sm text-ink"
            />
          </div>
        </>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="btn-pill btn-primary w-full text-sm disabled:opacity-60"
      >
        {isPending ? 'Updating...' : 'Update order status'}
      </button>
    </form>
  );
}
