import type { MetadataRoute } from 'next';
import { getSeoSettings } from '@/lib/seo';

export const revalidate = 3600;

export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getSeoSettings();
  const siteUrl = (settings.defaultSeo.siteUrl || 'https://ikoniz.com').replace(/\/+$/, '');
  const isGlobalIndexAllowed = settings.defaultSeo.defaultRobots?.index !== false;

  // Private routes that must never be indexed
  const disallowed: string[] = Array.from(
    new Set([
      ...(settings.robots.disallowedPaths || ['/admin', '/api']),
      '/admin',
      '/admin/*',
      '/api',
      '/api/*',
    ])
  );

  // If global indexing is disabled by admin
  if (!isGlobalIndexAllowed) {
    return {
      rules: {
        userAgent: '*',
        disallow: '/',
      },
      sitemap: `${siteUrl}/sitemap.xml`,
    };
  }

  // Include any specific page marked noIndex
  if (settings.pages && typeof settings.pages === 'object') {
    for (const [pathKey, page] of Object.entries(settings.pages)) {
      if (page.noIndex && !disallowed.includes(pathKey)) {
        disallowed.push(pathKey);
      }
    }
  }

  return {
    rules: {
      userAgent: '*',
      allow: settings.robots.allowAll ? '/' : undefined,
      disallow: disallowed,
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
