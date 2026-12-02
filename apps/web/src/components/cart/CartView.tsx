'use client';

import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useCart } from '@/components/cart/CartProvider';
import { formatKoboToNaira } from '@/lib/money';
import { createClient } from '@/lib/supabase/client';
import { getProductImagePublicUrl } from '@/lib/supabase/storage';

interface CartProductRow {
  id: string;
  title: string;
  price_kobo: number;
  stock_quantity: number;
  image_paths: string[] | null;
  store_name: string | null;
  store_slug: string | null;
  location_city: string | null;
  location_state: string | null;
}

export function CartView() {
  const { items, isHydrated, updateQuantity, removeItem, clearCart } = useCart();
  const [products, setProducts] = useState<Record<string, CartProductRow>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const productIdsKey = useMemo(
    () => items.map((i) => i.productId).sort().join(','),
    [items],
  );

  useEffect(() => {
    if (!isHydrated) return;

    if (items.length === 0) {
      setProducts({});
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const ids = items.map((i) => i.productId);

    supabase
      .from('public_products')
      .select(
        'id, title, price_kobo, stock_quantity, image_paths, store_name, store_slug, location_city, location_state',
      )
      .in('id', ids)
      .then(({ data, error: fetchError }) => {
        if (cancelled) return;
        if (fetchError) {
          setError('Could not load live product prices. Please refresh.');
          setLoading(false);
          return;
        }
        const map: Record<string, CartProductRow> = {};
        for (const row of (data ?? []) as CartProductRow[]) {
          if (row.id) map[row.id] = row;
        }
        setProducts(map);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isHydrated, productIdsKey, items]);

  const subtotalKobo = useMemo(() => {
    return items.reduce((sum, item) => {
      const p = products[item.productId];
      if (!p) return sum;
      return sum + p.price_kobo * item.quantity;
    }, 0);
  }, [items, products]);

  const hasUnavailableItem = useMemo(
    () =>
      items.some((item) => {
        const p = products[item.productId];
        return !p || p.stock_quantity < item.quantity;
      }),
    [items, products],
  );

  if (!isHydrated || loading) {
    return (
      <div className="space-y-4">
        <div className="card-fyser p-6 animate-pulse h-28 bg-white/70" />
        <div className="card-fyser p-6 animate-pulse h-28 bg-white/70" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="card-fyser p-10 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-tint text-accent">
          <ShoppingBag className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-heading text-xl font-bold text-ink">
          Your cart is empty
        </h2>
        <p className="mt-2 text-sm text-fyser-muted">
          Explore products from verified and independent sellers across Nigeria.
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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-8 space-y-4">
        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        {items.map((item) => {
          const product = products[item.productId];
          if (!product) {
            return (
              <div
                key={item.productId}
                className="card-fyser p-4 flex items-center justify-between gap-4 border-amber-200 bg-amber-50/40"
              >
                <div>
                  <p className="text-sm font-semibold text-ink">
                    Listing no longer available
                  </p>
                  <p className="text-xs text-fyser-muted">
                    Remove this item before checking out.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.productId)}
                  aria-label="Remove unavailable item"
                  className="btn-pill btn-secondary px-4 text-xs text-red-700"
                >
                  <Trash2 className="h-4 w-4 mr-1.5" />
                  Remove
                </button>
              </div>
            );
          }

          const imageUrl = product.image_paths?.[0]
            ? getProductImagePublicUrl(product.image_paths[0])
            : null;
          const outOfStock = product.stock_quantity < item.quantity;

          return (
            <div
              key={item.productId}
              className="card-fyser p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:items-center justify-between"
            >
              <div className="flex items-center gap-4 min-w-0">
                <Link
                  href={`/product/${product.id}`}
                  className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-fyser-border bg-tint-warm/40"
                >
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={product.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs text-fyser-muted">
                      No photo
                    </div>
                  )}
                </Link>

                <div className="min-w-0">
                  <Link
                    href={`/product/${product.id}`}
                    className="font-heading text-base font-semibold text-ink hover:text-accent hover:underline line-clamp-1"
                  >
                    {product.title}
                  </Link>
                  {product.store_name && (
                    <p className="text-xs text-fyser-muted mt-0.5">
                      Sold by {product.store_name}
                    </p>
                  )}
                  <p className="mt-1 font-heading text-base font-bold text-accent">
                    {formatKoboToNaira(product.price_kobo)}
                  </p>
                  {outOfStock && (
                    <p className="mt-1 text-xs font-medium text-red-700">
                      Only {product.stock_quantity} left in stock
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3">
                <div className="inline-flex items-center rounded-full border border-fyser-border bg-ground">
                  <button
                    type="button"
                    aria-label={`Decrease quantity of ${product.title}`}
                    onClick={() => updateQuantity(product.id, item.quantity - 1)}
                    className="flex h-11 w-11 items-center justify-center rounded-l-full text-ink hover:bg-tint-warm/50"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-[2rem] text-center text-sm font-semibold text-ink">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    aria-label={`Increase quantity of ${product.title}`}
                    disabled={item.quantity >= product.stock_quantity || item.quantity >= 99}
                    onClick={() => updateQuantity(product.id, item.quantity + 1)}
                    className="flex h-11 w-11 items-center justify-center rounded-r-full text-ink hover:bg-tint-warm/50 disabled:opacity-40"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  aria-label={`Remove ${product.title} from cart`}
                  onClick={() => removeItem(product.id)}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-fyser-border text-fyser-muted hover:text-red-700 hover:border-red-200"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}

        <div className="flex justify-end">
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-medium text-fyser-muted hover:text-red-700"
          >
            Clear cart
          </button>
        </div>
      </div>

      <aside className="lg:col-span-4 card-fyser p-6 space-y-4">
        <h2 className="font-heading text-lg font-bold text-ink">
          Order summary
        </h2>
        <div className="flex items-center justify-between text-sm">
          <span className="text-fyser-muted">Items subtotal</span>
          <span className="font-heading font-bold text-ink">
            {formatKoboToNaira(subtotalKobo)}
          </span>
        </div>
        <p className="text-xs text-fyser-muted leading-relaxed">
          Final totals and any applicable fees are confirmed server-side when
          you proceed to checkout.
        </p>
        {hasUnavailableItem ? (
          <button
            type="button"
            disabled
            className="btn-pill btn-primary w-full text-sm opacity-50 cursor-not-allowed"
          >
            Resolve unavailable items first
          </button>
        ) : (
          <Link href="/checkout" className="btn-pill btn-primary w-full text-sm">
            Proceed to checkout
          </Link>
        )}
      </aside>
    </div>
  );
}
