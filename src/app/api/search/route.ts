import { NextResponse } from 'next/server';
import { getPublicProjects, getPublicServices } from '@/lib/cms';
import { getPublicPricingPackages } from '@/lib/pricing';

export const dynamic = 'force-dynamic';

export interface SearchResultItem {
  id: string;
  type: 'service' | 'portfolio' | 'pricing';
  title: string;
  subtitle: string;
  href: string;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = (searchParams.get('q') || '').trim().toLowerCase();

    if (!query) {
      return NextResponse.json({ success: true, results: [] });
    }

    const [services, projects, packages] = await Promise.all([
      getPublicServices(),
      getPublicProjects(),
      getPublicPricingPackages(),
    ]);

    const matchesService = services
      .filter((s) =>
        [s.title, s.category, s.shortDesc, s.startingPrice]
          .filter(Boolean)
          .some((field) => field.toLowerCase().includes(query))
      )
      .map((s): SearchResultItem => ({
        id: `service-${s._id || s.slug}`,
        type: 'service',
        title: s.title,
        subtitle: [s.category, s.startingPrice].filter(Boolean).join(' · ') || 'Service',
        href: '/services',
      }));

    const matchesProject = projects
      .filter((p) =>
        [p.title, p.category, p.clientType, p.description, ...(p.tags || [])]
          .filter(Boolean)
          .some((field) => field.toLowerCase().includes(query))
      )
      .map((p): SearchResultItem => ({
        id: `project-${p._id || p.slug}`,
        type: 'portfolio',
        title: p.title,
        subtitle: [p.category, p.clientType].filter(Boolean).join(' · ') || 'Portfolio',
        href: '/portfolio',
      }));

    const matchesPricing = packages
      .filter((pkg) =>
        [pkg.name, pkg.serviceTitle, pkg.description, pkg.price]
          .filter(Boolean)
          .some((field) => String(field).toLowerCase().includes(query))
      )
      .map((pkg): SearchResultItem => ({
        id: `pricing-${pkg._id || pkg.slug}`,
        type: 'pricing',
        title: pkg.name,
        subtitle: [pkg.serviceTitle, pkg.price].filter(Boolean).join(' · ') || 'Pricing',
        href: '/pricing',
      }));

    const results = [...matchesService, ...matchesProject, ...matchesPricing].slice(0, 10);

    return NextResponse.json({ success: true, results });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to search content';
    return NextResponse.json({ success: false, error: message, results: [] }, { status: 500 });
  }
}
