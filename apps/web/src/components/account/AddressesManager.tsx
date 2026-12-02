'use client';

import { MapPin, Star, Trash2 } from 'lucide-react';
import { useState, useTransition } from 'react';
import {
  createAddressAction,
  deleteAddressAction,
  setDefaultAddressAction,
} from '@/lib/account/address-actions';
import { NIGERIA_STATES } from '@/lib/constants/nigeria';
import { savedAddressSchema } from '@/lib/orders/validation';

export interface AddressRow {
  id: string;
  label: string | null;
  recipient_name: string;
  phone: string;
  state: string;
  city: string;
  address_line: string;
  landmark: string | null;
  is_default: boolean;
}

export function AddressesManager({
  initialAddresses,
}: {
  initialAddresses: AddressRow[];
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [label, setLabel] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [phone, setPhone] = useState('');
  const [state, setState] = useState<(typeof NIGERIA_STATES)[number]>('Lagos');
  const [city, setCity] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [landmark, setLandmark] = useState('');
  const [isDefault, setIsDefault] = useState(initialAddresses.length === 0);

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const parsed = savedAddressSchema.safeParse({
      label,
      recipientName,
      phone,
      state,
      city,
      addressLine,
      landmark,
      isDefault,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please check the form.');
      return;
    }

    startTransition(async () => {
      const res = await createAddressAction(parsed.data);
      if (res.error) {
        setError(res.error);
        return;
      }
      setLabel('');
      setRecipientName('');
      setPhone('');
      setCity('');
      setAddressLine('');
      setLandmark('');
      setIsDefault(false);
      setSuccess('Address saved.');
    });
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-7 space-y-4">
        {initialAddresses.length === 0 ? (
          <div className="card-fyser p-8 text-center">
            <MapPin className="mx-auto h-8 w-8 text-fyser-muted" />
            <p className="mt-3 font-heading text-lg font-semibold text-ink">
              No saved addresses yet
            </p>
            <p className="mt-1 text-sm text-fyser-muted">
              Add a delivery address to speed up checkout.
            </p>
          </div>
        ) : (
          initialAddresses.map((addr) => (
            <div
              key={addr.id}
              className="card-fyser p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-heading text-base font-bold text-ink">
                    {addr.label || addr.recipient_name}
                  </p>
                  {addr.is_default && (
                    <span className="rounded-full bg-tint px-2.5 py-0.5 text-xs font-semibold text-accent">
                      Default
                    </span>
                  )}
                </div>
                <p className="text-sm text-ink">
                  {addr.recipient_name} · {addr.phone}
                </p>
                <p className="text-sm text-fyser-muted">
                  {addr.address_line}, {addr.city}, {addr.state}
                </p>
                {addr.landmark && (
                  <p className="text-xs text-fyser-muted">
                    Landmark: {addr.landmark}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!addr.is_default && (
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => {
                      setError(null);
                      startTransition(async () => {
                        const res = await setDefaultAddressAction(addr.id);
                        if (res.error) setError(res.error);
                      });
                    }}
                    className="btn-pill btn-secondary px-4 text-xs"
                  >
                    <Star className="h-3.5 w-3.5 mr-1.5" />
                    Set default
                  </button>
                )}
                <button
                  type="button"
                  disabled={isPending}
                  aria-label="Delete address"
                  onClick={() => {
                    setError(null);
                    startTransition(async () => {
                      const res = await deleteAddressAction(addr.id);
                      if (res.error) setError(res.error);
                    });
                  }}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-fyser-border text-fyser-muted hover:text-red-700 hover:border-red-200"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <form
        onSubmit={handleCreate}
        className="lg:col-span-5 card-fyser p-6 space-y-4"
      >
        <h2 className="font-heading text-lg font-bold text-ink">
          Add new address
        </h2>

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
          <label htmlFor="addr-label" className="block text-xs font-medium text-ink mb-1">
            Label (optional)
          </label>
          <input
            id="addr-label"
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="e.g. Home, Office"
            className="w-full min-h-[44px] rounded-xl border border-fyser-border bg-ground px-3 text-sm text-ink"
          />
        </div>

        <div>
          <label htmlFor="addr-name" className="block text-xs font-medium text-ink mb-1">
            Recipient full name
          </label>
          <input
            id="addr-name"
            type="text"
            required
            value={recipientName}
            onChange={(e) => setRecipientName(e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-fyser-border bg-ground px-3 text-sm text-ink"
          />
        </div>

        <div>
          <label htmlFor="addr-phone" className="block text-xs font-medium text-ink mb-1">
            Phone number
          </label>
          <input
            id="addr-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="08012345678"
            className="w-full min-h-[44px] rounded-xl border border-fyser-border bg-ground px-3 text-sm text-ink"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="addr-state" className="block text-xs font-medium text-ink mb-1">
              State
            </label>
            <select
              id="addr-state"
              value={state}
              onChange={(e) =>
                setState(e.target.value as (typeof NIGERIA_STATES)[number])
              }
              className="w-full min-h-[44px] rounded-xl border border-fyser-border bg-ground px-3 text-sm text-ink"
            >
              {NIGERIA_STATES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="addr-city" className="block text-xs font-medium text-ink mb-1">
              City
            </label>
            <input
              id="addr-city"
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-fyser-border bg-ground px-3 text-sm text-ink"
            />
          </div>
        </div>

        <div>
          <label htmlFor="addr-line" className="block text-xs font-medium text-ink mb-1">
            Street address
          </label>
          <input
            id="addr-line"
            type="text"
            required
            value={addressLine}
            onChange={(e) => setAddressLine(e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-fyser-border bg-ground px-3 text-sm text-ink"
          />
        </div>

        <div>
          <label htmlFor="addr-landmark" className="block text-xs font-medium text-ink mb-1">
            Landmark (optional)
          </label>
          <input
            id="addr-landmark"
            type="text"
            value={landmark}
            onChange={(e) => setLandmark(e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-fyser-border bg-ground px-3 text-sm text-ink"
          />
        </div>

        <label className="flex items-center gap-2 text-sm text-ink min-h-[44px] cursor-pointer">
          <input
            type="checkbox"
            checked={isDefault}
            onChange={(e) => setIsDefault(e.target.checked)}
            className="h-4 w-4 rounded border-fyser-border text-accent"
          />
          Set as default delivery address
        </label>

        <button
          type="submit"
          disabled={isPending}
          className="btn-pill btn-primary w-full text-sm disabled:opacity-60"
        >
          {isPending ? 'Saving...' : 'Save address'}
        </button>
      </form>
    </div>
  );
}
