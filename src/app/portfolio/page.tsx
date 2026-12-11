import type { Metadata } from 'next';
import { PageHero } from '@/components/ui/PageHero';
import { PortfolioClientView } from './PortfolioClientView';
import { getPublicPageGallery, getPublicProjects } from '@/lib/cms';
import { generatePageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return generatePageMetadata('/portfolio');
}

export default async function PortfolioPage() {
  const [projects, pageGallery] = await Promise.all([
    getPublicProjects(),
    getPublicPageGallery('portfolio'),
  ]);
  const heroProject = projects.find((project) => project.gallery?.[0] || project.afterImage || project.beforeImage);
  const image = pageGallery[0]?.url || heroProject?.gallery?.[0] || heroProject?.afterImage || heroProject?.beforeImage || '';

  return (
    <main className="overflow-x-clip">
      <PageHero
        badge="Selected work"
        title="A portfolio built on precision"
        subtitle="Explore recent image post-production work across fashion, jewelry, and commercial photography."
        image={image}
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Portfolio' }]}
      />
      <PortfolioClientView projects={projects} />
    </main>
  );
}