'use client';

import { ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { useCart } from '@/components/cart/CartProvider';

export function NavbarCartLink() {
  const { totalCount, isHydrated } = useCart();

  return (
    <Link
      href="/cart"
      aria-label={`Cart${isHydrated && totalCount > 0 ? ` (${totalCount} items)` : ''}`}
      className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-fyser-border bg-ground text-ink hover:bg-tint-warm/50 transition-colors"
    >
      <ShoppingBag className="h-4 w-4" />
      {isHydrated && totalCount > 0 && (
        <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold text-ground">
          {totalCount > 99 ? '99+' : totalCount}
        </span>
      )}
    </Link>
  );
}
