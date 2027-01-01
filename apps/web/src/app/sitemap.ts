import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const now = new Date();
  const routes = ['', '/admission', '/results', '/notices', '/contact'];

  return routes.flatMap((route) =>
    (['en', 'bn'] as const).map((locale) => ({
      url: `${siteUrl}/${locale}${route}`,
      lastModified: now,
      changeFrequency: route === '' ? 'weekly' : 'monthly',
      priority: route === '' ? 1 : 0.8,
      alternates: {
        languages: {
          en: `${siteUrl}/en${route}`,
          bn: `${siteUrl}/bn${route}`,
        },
      },
    })),
  );
}
