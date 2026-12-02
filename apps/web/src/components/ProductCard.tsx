import Image from 'next/image';
import Link from 'next/link';
import { formatConditionLabel, type ProductCardItem } from '@/lib/api/marketplace';
import { formatKoboToNaira } from '@/lib/money';
import { WishlistButton } from './WishlistButton';

interface ProductCardProps {
  product: ProductCardItem;
  isWishlisted?: boolean;
}

export function ProductCard({ product, isWishlisted = false }: ProductCardProps) {
  const coverUrl = product.imageUrls[0];

  return (
    <article className="group card-fyser overflow-hidden flex flex-col transition-shadow hover:shadow-md">
      <div className="relative aspect-[4/3] w-full bg-tint-warm overflow-hidden">
        <Link href={`/product/${product.id}`} className="block h-full w-full">
          {coverUrl ? (
            <Image
              src={coverUrl}
              alt={product.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm font-medium text-fyser-muted">
              Photo
            </div>
          )}
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5">
          <span className="rounded-full bg-ground/95 px-2.5 py-0.5 text-xs font-medium text-ink shadow-sm">
            {formatConditionLabel(product.condition)}
          </span>
          {product.is_featured && (
            <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-ground shadow-sm">
              Featured
            </span>
          )}
        </div>

        <div className="absolute right-2.5 top-2.5 z-10">
          <WishlistButton productId={product.id} initialSaved={isWishlisted} />
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <Link href={`/product/${product.id}`} className="block">
          <h3 className="font-heading text-base font-semibold text-ink line-clamp-2 group-hover:text-accent transition-colors">
            {product.title}
          </h3>
          <p className="mt-1.5 font-heading text-lg font-bold text-accent">
            {formatKoboToNaira(product.price_kobo)}
          </p>
        </Link>

        <div className="mt-3 flex items-center justify-between border-t border-fyser-border pt-3 text-xs text-fyser-muted">
          {product.store_slug ? (
            <Link
              href={`/store/${encodeURIComponent(product.store_slug)}`}
              className="truncate font-medium text-ink hover:text-accent hover:underline"
            >
              {product.store_name}
              {product.verification_status === 'verified' ? ' ✓' : ''}
            </Link>
          ) : (
            <span className="truncate font-medium text-ink">
              {product.store_name}
              {product.verification_status === 'verified' ? ' ✓' : ''}
            </span>
          )}
          <span className="shrink-0 ml-2">
            {product.location_city}, {product.location_state}
          </span>
        </div>
      </div>
    </article>
  );
}
