import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/en', '/bn', '/en/admission', '/bn/admission', '/en/contact', '/bn/contact'],
        disallow: ['/en/portal', '/bn/portal', '/en/login', '/bn/login', '/en/register', '/bn/register'],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
