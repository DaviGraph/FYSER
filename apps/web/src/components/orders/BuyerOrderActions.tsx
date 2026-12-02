'use client';

import { CheckCircle2, Star, XCircle } from 'lucide-react';
import { useState, useTransition } from 'react';
import {
  buyerCancelOrderAction,
  buyerConfirmDeliveryAction,
  createReviewAction,
} from '@/lib/orders/actions';

export function BuyerOrderActions({
  orderId,
  status,
}: {
  orderId: string;
  status: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const canCancel = status === 'pending_payment';
  const canConfirmDelivery = status === 'shipped' || status === 'delivered';

  if (!canCancel && !canConfirmDelivery) return null;

  return (
    <div className="space-y-3">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800"
        >
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-xl border border-emerald-200 bg-tint px-4 py-2.5 text-xs text-accent font-medium">
          {success}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        {canCancel && (
          <button
            type="button"
            disabled={isPending}
            onClick={() => {
              setError(null);
              setSuccess(null);
              startTransition(async () => {
                const res = await buyerCancelOrderAction(orderId);
                if (res.error) setError(res.error);
                else setSuccess('Order cancelled.');
              });
            }}
            className="btn-pill btn-secondary text-sm text-red-700 border-red-200 hover:bg-red-50"
          >
            <XCircle className="h-4 w-4 mr-2" />
            {isPending ? 'Cancelling...' : 'Cancel unpaid order'}
          </button>
        )}

        {canConfirmDelivery && (
          <button
            type="button"
            disabled={isPending}
            onClick={() => {
              setError(null);
              setSuccess(null);
              startTransition(async () => {
                const res = await buyerConfirmDeliveryAction(orderId);
                if (res.error) setError(res.error);
                else setSuccess('Delivery confirmed! You can now review your items.');
              });
            }}
            className="btn-pill btn-primary text-sm"
          >
            <CheckCircle2 className="h-4 w-4 mr-2" />
            {isPending ? 'Confirming...' : 'Confirm delivery'}
          </button>
        )}
      </div>
    </div>
  );
}

export function OrderItemReviewForm({
  orderItemId,
  itemTitle,
  alreadyReviewed,
}: {
  orderItemId: string;
  itemTitle: string;
  alreadyReviewed: boolean;
}) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(alreadyReviewed);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  if (submitted) {
    return (
      <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-accent">
        <Star className="h-3.5 w-3.5 fill-current" />
        Review submitted
      </p>
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await createReviewAction({
        orderItemId,
        rating,
        comment,
      });
      if (res.error) {
        setError(res.error);
        return;
      }
      setSubmitted(true);
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-3 rounded-xl border border-fyser-border bg-ground p-3 space-y-2.5"
    >
      <p className="text-xs font-semibold text-ink">
        Review {itemTitle}
      </p>
      {error && <p className="text-xs text-red-700">{error}</p>}
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            aria-label={`Rate ${star} stars`}
            onClick={() => setRating(star)}
            className="flex h-11 w-11 items-center justify-center rounded-lg hover:bg-tint"
          >
            <Star
              className={`h-4 w-4 ${
                star <= rating
                  ? 'fill-amber-400 text-amber-500'
                  : 'text-fyser-muted'
              }`}
            />
          </button>
        ))}
      </div>
      <div>
        <label htmlFor={`rev-${orderItemId}`} className="sr-only">
          Review comment
        </label>
        <textarea
          id={`rev-${orderItemId}`}
          rows={2}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share your experience with this item (optional)"
          className="w-full rounded-xl border border-fyser-border bg-white px-3 py-2 text-xs text-ink"
        />
      </div>
      <button
        type="submit"
        disabled={isPending}
        className="btn-pill btn-primary px-4 text-xs"
      >
        {isPending ? 'Submitting...' : 'Submit review'}
      </button>
    </form>
  );
}
