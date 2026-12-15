import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl() ?? 'https://multacerta-ao.netlify.app';

  return [
    {
      url: `${siteUrl}/`,
      lastModified: new Date('2026-12-14T00:00:00.000Z'),
      changeFrequency: 'weekly',
      priority: 1,
    },
  ];
}
