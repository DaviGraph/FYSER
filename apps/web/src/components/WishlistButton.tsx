'use client';

import { Heart } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { toggleWishlistAction } from '@/lib/wishlist/actions';

interface WishlistButtonProps {
  productId: string;
  initialSaved?: boolean;
  variant?: 'icon' | 'pill';
  className?: string;
}

export function WishlistButton({
  productId,
  initialSaved = false,
  variant = 'icon',
  className = '',
}: WishlistButtonProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [saved, setSaved] = useState(initialSaved);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleToggle() {
    setError(null);
    const nextSaved = !saved;
    setSaved(nextSaved);

    startTransition(async () => {
      const res = await toggleWishlistAction(productId, nextSaved);
      if (res.requiresAuth) {
        setSaved(!nextSaved);
        router.push(`/login?next=${encodeURIComponent(pathname || '/')}`);
        return;
      }

      if (res.error) {
        setSaved(!nextSaved);
        setError(res.error);
        return;
      }

      router.refresh();
    });
  }

  if (variant === 'pill') {
    return (
      <div className="inline-flex flex-col">
        <button
          type="button"
          onClick={handleToggle}
          disabled={isPending}
          aria-pressed={saved}
          aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
          className={`btn-pill btn-secondary gap-2 px-4 text-sm disabled:opacity-60 ${
            saved ? 'border-accent/40 bg-tint text-accent' : ''
          } ${className}`}
        >
          <Heart
            className={`h-4 w-4 ${saved ? 'fill-accent text-accent' : 'text-ink'}`}
          />
          <span>{saved ? 'Saved' : 'Save'}</span>
        </button>
        {error && (
          <span role="alert" className="mt-1 text-xs text-red-700">
            {error}
          </span>
        )}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={isPending}
      aria-pressed={saved}
      aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
      title={error ?? (saved ? 'Remove from wishlist' : 'Save to wishlist')}
      className={`inline-flex h-11 w-11 items-center justify-center rounded-full bg-ground/95 text-ink shadow-sm transition-colors hover:bg-white disabled:opacity-60 ${className}`}
    >
      <Heart
        className={`h-4 w-4 transition-colors ${
          saved ? 'fill-red-600 text-red-600' : 'text-ink'
        }`}
      />
    </button>
  );
}
