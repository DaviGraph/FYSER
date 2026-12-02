import type { MetadataRoute } from 'next';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://fyser.ng').replace(
  /\/$/,
  '',
);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, changeFrequency: 'daily', priority: 1.0 },
    { url: `${siteUrl}/shop`, changeFrequency: 'hourly', priority: 0.9 },
    { url: `${siteUrl}/terms`, changeFrequency: 'monthly', priority: 0.3 },
    { url: `${siteUrl}/privacy`, changeFrequency: 'monthly', priority: 0.3 },
  ];

  try {
    const supabase = await createClient();
    const [productsRes, sellersRes] = await Promise.all([
      supabase
        .from('public_products')
        .select('id, published_at, created_at')
        .limit(500),
      supabase
        .from('public_sellers')
        .select('store_slug, created_at')
        .limit(500),
    ]);

    const productEntries: MetadataRoute.Sitemap = (productsRes.data ?? [])
      .filter((p) => Boolean(p.id))
      .map((p) => ({
        url: `${siteUrl}/product/${p.id}`,
        lastModified: p.published_at ?? p.created_at ?? undefined,
        changeFrequency: 'daily' as const,
        priority: 0.8,
      }));

    const sellerEntries: MetadataRoute.Sitemap = (sellersRes.data ?? [])
      .filter((s) => Boolean(s.store_slug))
      .map((s) => ({
        url: `${siteUrl}/store/${encodeURIComponent(s.store_slug!)}`,
        lastModified: s.created_at ?? undefined,
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      }));

    return [...staticRoutes, ...productEntries, ...sellerEntries];
  } catch {
    return staticRoutes;
  }
}
