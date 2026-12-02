'use client';

import { Megaphone } from 'lucide-react';
import { useState, useTransition } from 'react';
import { advertRequestSchema } from '@/lib/orders/validation';
import { submitAdvertRequestAction } from '@/lib/sell/advert-actions';

export function AdvertRequestForm({
  products,
}: {
  products: Array<{ id: string; title: string }>;
}) {
  const [title, setTitle] = useState('');
  const [productId, setProductId] = useState('');
  const [message, setMessage] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const parsed = advertRequestSchema.safeParse({
      title,
      productId,
      message,
      startDate,
      endDate,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please check the form.');
      return;
    }

    startTransition(async () => {
      const res = await submitAdvertRequestAction(parsed.data);
      if (res.error) {
        setError(res.error);
        return;
      }
      setTitle('');
      setProductId('');
      setMessage('');
      setStartDate('');
      setEndDate('');
      setSuccess('Advert request submitted for admin review.');
    });
  }

  return (
    <form onSubmit={handleSubmit} className="card-fyser p-6 space-y-4">
      <div className="flex items-center gap-2">
        <Megaphone className="h-5 w-5 text-accent" />
        <h2 className="font-heading text-lg font-bold text-ink">
          Request promotion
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
        <label htmlFor="ad-title" className="block text-xs font-medium text-ink mb-1">
          Campaign title
        </label>
        <input
          id="ad-title"
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Weekend Flash Feature"
          className="w-full min-h-[44px] rounded-xl border border-fyser-border bg-ground px-3 text-sm text-ink"
        />
      </div>

      <div>
        <label htmlFor="ad-product" className="block text-xs font-medium text-ink mb-1">
          Listing to promote (optional)
        </label>
        <select
          id="ad-product"
          value={productId}
          onChange={(e) => setProductId(e.target.value)}
          className="w-full min-h-[44px] rounded-xl border border-fyser-border bg-ground px-3 text-sm text-ink"
        >
          <option value="">Entire store</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="ad-start" className="block text-xs font-medium text-ink mb-1">
            Preferred start date
          </label>
          <input
            id="ad-start"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-fyser-border bg-ground px-3 text-sm text-ink"
          />
        </div>
        <div>
          <label htmlFor="ad-end" className="block text-xs font-medium text-ink mb-1">
            Preferred end date
          </label>
          <input
            id="ad-end"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-fyser-border bg-ground px-3 text-sm text-ink"
          />
        </div>
      </div>

      <div>
        <label htmlFor="ad-msg" className="block text-xs font-medium text-ink mb-1">
          Notes for FYSER team (optional)
        </label>
        <textarea
          id="ad-msg"
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us what you'd like to highlight."
          className="w-full rounded-xl border border-fyser-border bg-ground px-3 py-2 text-sm text-ink"
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="btn-pill btn-primary w-full text-sm disabled:opacity-60"
      >
        {isPending ? 'Submitting...' : 'Submit advert request'}
      </button>
    </form>
  );
}
