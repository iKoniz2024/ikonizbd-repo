import type { Metadata } from 'next';
import { Fragment } from 'react';
import { BeforeAfterSlider } from '@/components/sections/BeforeAfterSlider';
import { CompanyAboutIntro } from '@/components/sections/CompanyAboutIntro';
import { FinalCTA } from '@/components/sections/FinalCTA';
import { HomeAnimatedGallery } from '@/components/sections/HomeAnimatedGallery';
import { ProcessTimeline } from '@/components/sections/ProcessTimeline';
import { SelectedProjectGallery } from '@/components/sections/SelectedProjectGallery';
import { StatsSection } from '@/components/sections/StatsSection';
import { Testimonials } from '@/components/sections/Testimonials';
import { ServicesListWithFilter } from '@/components/services/ServicesListWithFilter';
import { ClientLogos } from '@/components/brands/ClientLogos';
import { getPublicPageGallery, getPublicProjects, getPublicServices } from '@/lib/cms';
import { getPublicBrands } from '@/lib/brands';
import { getHomepageSettings } from '@/lib/homepage';
import { getContactSettings } from '@/lib/contact';
import { getPublicTestimonials } from '@/lib/testimonials';
import { getAboutSettings } from '@/lib/about';

export const dynamic = 'force-dynamic';

function pickRandomAboutImage(images: Awaited<ReturnType<typeof getPublicPageGallery>>) {
  if (images.length === 0) return undefined;
  return images[Math.floor(Math.random() * images.length)];
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getHomepageSettings();
  return {
    title: settings.seo.metaTitle,
    description: settings.seo.metaDescription,
    keywords: settings.seo.keywords,
    openGraph: settings.seo.ogImage ? { images: [settings.seo.ogImage] } : undefined,
  };
}

export default async function HomePage() {
  const [settings, services, projects, testimonials, contactSettings, aboutSettings, brands, homeGallery, servicesGallery, portfolioGallery, aboutGallery] = await Promise.all([
    getHomepageSettings(),
    getPublicServices(),
    getPublicProjects(),
    getPublicTestimonials(),
    getContactSettings(),
    getAboutSettings(),
    getPublicBrands(),
    getPublicPageGallery('home'),
    getPublicPageGallery('services'),
    getPublicPageGallery('portfolio'),
    getPublicPageGallery('about'),
  ]);
  const orderedSections = [...settings.sections]
    .filter((section) => section.enabled)
    .sort((a, b) => a.order - b.order);

  const processIdx = orderedSections.findIndex((s) => s.id === 'process');
  const testimonialsIdx = orderedSections.findIndex((s) => s.id === 'testimonials');
  if (processIdx !== -1 && testimonialsIdx !== -1 && testimonialsIdx < processIdx) {
    [orderedSections[processIdx], orderedSections[testimonialsIdx]] = [
      orderedSections[testimonialsIdx],
      orderedSections[processIdx],
    ];
  }
  const enabledAboutSections = new Set(aboutSettings.sections.filter((section) => section.enabled).map((section) => section.id));
  const featuredProjects = projects.filter((project) => project.isFeatured);
  const showcaseProjects = [
    ...featuredProjects,
    ...projects.filter((project) => !project.isFeatured),
  ].slice(0, 6);
  const stats =
    aboutSettings.stats && aboutSettings.stats.length > 0
      ? aboutSettings.stats
      : settings.stats || [];
  const process = settings.process;
  const ctaEmail = contactSettings.primaryEmail || settings.finalCta?.email || '';
  const randomAboutImage = pickRandomAboutImage(aboutGallery);
  const finalCta = {
    ...settings.finalCta,
    email: ctaEmail,
    secondaryBtnText: settings.finalCta?.secondaryBtnText || (ctaEmail ? `Email ${ctaEmail}` : ''),
  };

  return (
    <main className="overflow-x-clip">
      {orderedSections.map((section) => {
        switch (section.id) {
          case 'hero':
            return (
              <Fragment key="hero">
                <HomeAnimatedGallery images={homeGallery} />
                <ClientLogos brands={brands} />
                {enabledAboutSections.has('story') && (
                  <CompanyAboutIntro
                    settings={aboutSettings}
                    contactSettings={contactSettings}
                    aboutImage={randomAboutImage}
                    aboutGallery={aboutGallery}
                  />
                )}
                <StatsSection stats={stats} />
              </Fragment>
            );
          case 'whyUs':
            return null;
          case 'stats':
            return null;
          case 'services':
            return (
              <ServicesListWithFilter
                key="services"
                services={services}
                galleryImages={servicesGallery}
                showAllHref="/services"
              />
            );
          case 'beforeAfter':
            return (
              <BeforeAfterSlider
                key="beforeAfter"
                items={settings.beforeAfter.items || []}
                title={settings.beforeAfter.title}
                subtitle={settings.beforeAfter.subtitle}
              />
            );
          case 'portfolio':
            return (
              <SelectedProjectGallery
                key="portfolio"
                projects={showcaseProjects}
                totalCount={projects.length}
                galleryImages={portfolioGallery}
                aboutGallery={aboutGallery}
                showAllLink
              />
            );
          case 'process':
            return <ProcessTimeline key="process" process={process} />;
          case 'testimonials':
            return (
              <Testimonials
                key="testimonials"
                items={testimonials}
                badge={settings.testimonials.badge}
                title={settings.testimonials.title}
                subtitle={settings.testimonials.subtitle}
              />
            );
          case 'finalCta':
            return (
              <FinalCTA
                key="finalCta"
                cta={finalCta}
                bgImage="/api/media/vitaly-gariev-wxlchfuvqr0-unsplash-1796364395843-ddg48n.webp"
              />
            );
          default:
            return null;
        }
      })}
    </main>
  );
}