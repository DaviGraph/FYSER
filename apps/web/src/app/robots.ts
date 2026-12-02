import type { MetadataRoute } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://fyser.ng';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/shop', '/product/', '/store/', '/terms', '/privacy'],
        disallow: [
          '/admin',
          '/account',
          '/sell',
          '/checkout',
          '/orders',
          '/messages',
          '/notifications',
          '/cart',
        ],
      },
    ],
    sitemap: `${siteUrl.replace(/\/$/, '')}/sitemap.xml`,
  };
}
