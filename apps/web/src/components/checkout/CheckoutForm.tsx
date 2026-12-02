'use client';

import { AlertCircle, CreditCard, Lock, MapPin } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useCart } from '@/components/cart/CartProvider';
import type { AddressRow } from '@/components/account/AddressesManager';
import { NIGERIA_STATES } from '@/lib/constants/nigeria';
import { formatKoboToNaira } from '@/lib/money';
import { checkoutAddressSchema } from '@/lib/orders/validation';
import { createClient } from '@/lib/supabase/client';

interface CheckoutProductRow {
  id: string;
  title: string;
  price_kobo: number;
  stock_quantity: number;
  store_name: string | null;
}

export function CheckoutForm({
  savedAddresses,
  isAuthenticated,
}: {
  savedAddresses: AddressRow[];
  isAuthenticated: boolean;
}) {
  const { items, isHydrated, clearCart } = useCart();
  const [products, setProducts] = useState<Record<string, CheckoutProductRow>>(
    {},
  );
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paymentNotConfigured, setPaymentNotConfigured] = useState<{
    reference: string;
    message: string;
  } | null>(null);

  const defaultAddr =
    savedAddresses.find((a) => a.is_default) ?? savedAddresses[0] ?? null;

  const [selectedAddressId, setSelectedAddressId] = useState<string>(
    defaultAddr?.id ?? 'new',
  );
  const [recipientName, setRecipientName] = useState(
    defaultAddr?.recipient_name ?? '',
  );
  const [phone, setPhone] = useState(defaultAddr?.phone ?? '');
  const [state, setState] = useState<(typeof NIGERIA_STATES)[number]>(
    (defaultAddr?.state as (typeof NIGERIA_STATES)[number]) ?? 'Lagos',
  );
  const [city, setCity] = useState(defaultAddr?.city ?? '');
  const [addressLine, setAddressLine] = useState(
    defaultAddr?.address_line ?? '',
  );
  const [landmark, setLandmark] = useState(defaultAddr?.landmark ?? '');

  function applySavedAddress(id: string) {
    setSelectedAddressId(id);
    if (id === 'new') {
      setRecipientName('');
      setPhone('');
      setState('Lagos');
      setCity('');
      setAddressLine('');
      setLandmark('');
      return;
    }
    const found = savedAddresses.find((a) => a.id === id);
    if (found) {
      setRecipientName(found.recipient_name);
      setPhone(found.phone);
      setState(
        (NIGERIA_STATES.includes(
          found.state as (typeof NIGERIA_STATES)[number],
        )
          ? found.state
          : 'Lagos') as (typeof NIGERIA_STATES)[number],
      );
      setCity(found.city);
      setAddressLine(found.address_line);
      setLandmark(found.landmark ?? '');
    }
  }

  useEffect(() => {
    if (!isHydrated) return;
    if (items.length === 0) {
      setLoadingProducts(false);
      return;
    }

    let cancelled = false;
    setLoadingProducts(true);
    const supabase = createClient();
    supabase
      .from('public_products')
      .select('id, title, price_kobo, stock_quantity, store_name')
      .in(
        'id',
        items.map((i) => i.productId),
      )
      .then(({ data }) => {
        if (cancelled) return;
        const map: Record<string, CheckoutProductRow> = {};
        for (const row of (data ?? []) as CheckoutProductRow[]) {
          if (row.id) map[row.id] = row;
        }
        setProducts(map);
        setLoadingProducts(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isHydrated, items]);

  const subtotalKobo = useMemo(
    () =>
      items.reduce((sum, item) => {
        const p = products[item.productId];
        return p ? sum + p.price_kobo * item.quantity : sum;
      }, 0),
    [items, products],
  );

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPaymentNotConfigured(null);

    if (!isAuthenticated) {
      setError('Please sign in to complete your order.');
      return;
    }

    if (items.length === 0) {
      setError('Your cart is empty.');
      return;
    }

    const parsed = checkoutAddressSchema.safeParse({
      recipientName,
      phone,
      state,
      city,
      addressLine,
      landmark,
    });
    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message ?? 'Please check your delivery details.',
      );
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      const rpcItems = items.map((i) => ({
        product_id: i.productId,
        quantity: i.quantity,
      }));

      const { data: checkoutData, error: checkoutError } = await supabase.rpc(
        'create_checkout',
        {
          p_items: rpcItems,
          p_recipient_name: parsed.data.recipientName,
          p_phone: parsed.data.phone,
          p_state: parsed.data.state,
          p_city: parsed.data.city,
          p_address: parsed.data.addressLine,
          p_landmark: parsed.data.landmark ? parsed.data.landmark : undefined,
        },
      );

      if (checkoutError || !checkoutData) {
        setError(
          checkoutError?.message ?? 'Could not create checkout. Please try again.',
        );
        setSubmitting(false);
        return;
      }

      const result = checkoutData as {
        payment_id?: string;
        reference?: string;
        amount_kobo?: number;
        order_ids?: string[];
      };

      if (!result.reference) {
        setError('Checkout did not return a payment reference.');
        setSubmitting(false);
        return;
      }

      const { data: payData, error: payError } =
        await supabase.functions.invoke('paystack-initialize', {
          body: { reference: result.reference },
        });

      const payPayload = payData as {
        authorization_url?: string;
        error?: string;
        message?: string;
      } | null;

      if (payError || !payPayload?.authorization_url) {
        const rawMsg =
          payPayload?.error ||
          payPayload?.message ||
          payError?.message ||
          'Payments are not configured yet.';
        clearCart();
        setPaymentNotConfigured({
          reference: result.reference,
          message: rawMsg.toLowerCase().includes('not configured')
            ? 'Online payments are not configured yet on this environment. Your order was created as pending payment and can be reviewed in your Orders page.'
            : `Your order was created (ref: ${result.reference}), but payment initialization is currently unavailable: ${rawMsg}`,
        });
        setSubmitting(false);
        return;
      }

      clearCart();
      window.location.href = payPayload.authorization_url;
    } catch {
      setError('An unexpected error occurred during checkout.');
      setSubmitting(false);
    }
  }

  if (!isHydrated || loadingProducts) {
    return <div className="card-fyser p-8 animate-pulse h-64 bg-white/70" />;
  }

  if (paymentNotConfigured) {
    return (
      <div className="card-fyser p-8 max-w-xl mx-auto text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-tint-warm text-ink">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h2 className="font-heading text-2xl font-bold text-ink">
          Order created — payment pending
        </h2>
        <p className="text-sm text-fyser-muted leading-relaxed">
          {paymentNotConfigured.message}
        </p>
        <p className="text-xs font-mono text-fyser-muted">
          Reference: {paymentNotConfigured.reference}
        </p>
        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <Link href="/orders" className="btn-pill btn-primary text-sm">
            View my orders
          </Link>
          <Link href="/shop" className="btn-pill btn-secondary text-sm">
            Continue shopping
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="card-fyser p-10 text-center max-w-xl mx-auto">
        <h2 className="font-heading text-xl font-bold text-ink">
          Your cart is empty
        </h2>
        <p className="mt-2 text-sm text-fyser-muted">
          Add items to your cart before checking out.
        </p>
        <div className="mt-6">
          <Link href="/shop" className="btn-pill btn-primary text-sm">
            Browse shop
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleCheckout}
      className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
    >
      <div className="lg:col-span-7 card-fyser p-6 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-heading text-xl font-bold text-ink">
            Delivery details
          </h2>
          {isAuthenticated && (
            <Link
              href="/account/addresses"
              className="text-xs font-medium text-accent hover:underline"
            >
              Manage saved addresses
            </Link>
          )}
        </div>

        {!isAuthenticated && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            Please{' '}
            <Link href="/login?next=/checkout" className="font-semibold underline">
              sign in
            </Link>{' '}
            with a confirmed email to place your order.
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        {savedAddresses.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-fyser-muted">
              Saved addresses
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {savedAddresses.map((addr) => (
                <button
                  key={addr.id}
                  type="button"
                  onClick={() => applySavedAddress(addr.id)}
                  className={`text-left rounded-xl border p-3 text-xs transition-colors ${
                    selectedAddressId === addr.id
                      ? 'border-accent bg-tint/50'
                      : 'border-fyser-border hover:border-ink/40'
                  }`}
                >
                  <p className="font-semibold text-ink flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-accent" />
                    {addr.label || addr.recipient_name}
                  </p>
                  <p className="mt-1 text-fyser-muted line-clamp-1">
                    {addr.address_line}, {addr.city}
                  </p>
                </button>
              ))}
              <button
                type="button"
                onClick={() => applySavedAddress('new')}
                className={`text-left rounded-xl border p-3 text-xs transition-colors ${
                  selectedAddressId === 'new'
                    ? 'border-accent bg-tint/50'
                    : 'border-fyser-border hover:border-ink/40'
                }`}
              >
                <p className="font-semibold text-ink">+ Use a different address</p>
                <p className="mt-1 text-fyser-muted">Enter details below</p>
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="co-name"
              className="block text-xs font-medium text-ink mb-1"
            >
              Recipient full name
            </label>
            <input
              id="co-name"
              type="text"
              required
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-fyser-border bg-ground px-3 text-sm text-ink"
            />
          </div>
          <div>
            <label
              htmlFor="co-phone"
              className="block text-xs font-medium text-ink mb-1"
            >
              Phone number
            </label>
            <input
              id="co-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-fyser-border bg-ground px-3 text-sm text-ink"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="co-state"
              className="block text-xs font-medium text-ink mb-1"
            >
              State
            </label>
            <select
              id="co-state"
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
            <label
              htmlFor="co-city"
              className="block text-xs font-medium text-ink mb-1"
            >
              City
            </label>
            <input
              id="co-city"
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-fyser-border bg-ground px-3 text-sm text-ink"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="co-address"
            className="block text-xs font-medium text-ink mb-1"
          >
            Delivery address
          </label>
          <input
            id="co-address"
            type="text"
            required
            value={addressLine}
            onChange={(e) => setAddressLine(e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-fyser-border bg-ground px-3 text-sm text-ink"
          />
        </div>

        <div>
          <label
            htmlFor="co-landmark"
            className="block text-xs font-medium text-ink mb-1"
          >
            Landmark (optional)
          </label>
          <input
            id="co-landmark"
            type="text"
            value={landmark}
            onChange={(e) => setLandmark(e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-fyser-border bg-ground px-3 text-sm text-ink"
          />
        </div>
      </div>

      <aside className="lg:col-span-5 card-fyser p-6 space-y-4">
        <h2 className="font-heading text-lg font-bold text-ink">
          Order summary
        </h2>
        <div className="divide-y divide-fyser-border">
          {items.map((item) => {
            const p = products[item.productId];
            if (!p) return null;
            return (
              <div
                key={item.productId}
                className="py-3 flex items-start justify-between gap-3 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-medium text-ink line-clamp-1">{p.title}</p>
                  <p className="text-xs text-fyser-muted">
                    Qty {item.quantity} · {p.store_name ?? 'Seller'}
                  </p>
                </div>
                <span className="font-medium text-ink shrink-0">
                  {formatKoboToNaira(p.price_kobo * item.quantity)}
                </span>
              </div>
            );
          })}
        </div>

        <div className="border-t border-fyser-border pt-4 flex items-center justify-between text-base">
          <span className="font-semibold text-ink">Items total</span>
          <span className="font-heading text-xl font-bold text-accent">
            {formatKoboToNaira(subtotalKobo)}
          </span>
        </div>

        <button
          type="submit"
          disabled={submitting || !isAuthenticated}
          className="btn-pill btn-primary w-full text-sm disabled:opacity-50"
        >
          <CreditCard className="h-4 w-4 mr-2" />
          {submitting ? 'Preparing payment...' : 'Pay with Paystack'}
        </button>

        <p className="flex items-center justify-center gap-1.5 text-xs text-fyser-muted">
          <Lock className="h-3.5 w-3.5" />
          Totals are verified server-side before payment.
        </p>
      </aside>
    </form>
  );
}
