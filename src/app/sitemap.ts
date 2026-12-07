import type { MetadataRoute } from 'next';
import { getSeoSettings, DEFAULT_PAGES_SEO } from '@/lib/seo';
import { getPublicServices, getPublicProjects } from '@/lib/cms';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [seoSettings, services, projects] = await Promise.all([
    getSeoSettings().catch(() => null),
    getPublicServices().catch(() => []),
    getPublicProjects().catch(() => []),
  ]);

  const siteUrl = (seoSettings?.defaultSeo?.siteUrl || 'https://ikoniz.com').replace(/\/$/, '');
  const pagesMap = seoSettings?.pages || DEFAULT_PAGES_SEO;
  const now = new Date();

  const staticRoutes = ['/', '/about-us', '/services', '/portfolio', '/pricing', '/contact-us', '/privacy', '/terms'];

  const entries: MetadataRoute.Sitemap = [];

  for (const route of staticRoutes) {
    const pageSeo = pagesMap[route] || DEFAULT_PAGES_SEO[route];
    if (pageSeo?.noIndex) continue;

    entries.push({
      url: `${siteUrl}${route === '/' ? '' : route}`,
      lastModified: now,
      changeFrequency: pageSeo?.changeFrequency || 'weekly',
      priority: typeof pageSeo?.priority === 'number' ? pageSeo.priority : route === '/' ? 1.0 : 0.8,
    });
  }

  for (const service of services) {
    if (!service.slug) continue;
    entries.push({
      url: `${siteUrl}/services#${encodeURIComponent(service.slug)}`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
    });
  }

  for (const project of projects) {
    if (!project.slug) continue;
    entries.push({
      url: `${siteUrl}/portfolio#${encodeURIComponent(project.slug)}`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.6,
    });
  }

  return entries;
}
