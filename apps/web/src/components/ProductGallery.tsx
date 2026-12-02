'use client';

import Image from 'next/image';
import { useState } from 'react';

interface ProductGalleryProps {
  title: string;
  imageUrls: string[];
}

export function ProductGallery({ title, imageUrls }: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const activeUrl = imageUrls[selectedIndex];

  if (imageUrls.length === 0) {
    return (
      <div className="card-fyser aspect-square w-full bg-tint-warm flex items-center justify-center">
        <span className="text-base font-medium text-fyser-muted">Photo</span>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-fyser-border bg-tint-warm">
        <Image
          src={activeUrl}
          alt={`${title} — image ${selectedIndex + 1}`}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
        />
      </div>

      {imageUrls.length > 1 && (
        <div className="grid grid-cols-5 gap-2.5">
          {imageUrls.map((url, idx) => (
            <button
              key={`${url}-${idx}`}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              aria-label={`View image ${idx + 1}`}
              className={`relative aspect-square overflow-hidden rounded-xl border transition-all ${
                idx === selectedIndex
                  ? 'border-accent ring-2 ring-accent/30'
                  : 'border-fyser-border opacity-80 hover:opacity-100'
              }`}
            >
              <Image
                src={url}
                alt={`${title} thumbnail ${idx + 1}`}
                fill
                sizes="96px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
