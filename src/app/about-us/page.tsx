import type { Metadata } from 'next';
import { getAboutSettings } from '@/lib/about';
import { getContactSettings } from '@/lib/contact';
import { getPublicBrands } from '@/lib/brands';
import { getPublicPageGallery } from '@/lib/cms';
import { ClientLogos } from '@/components/brands/ClientLogos';
import { PageHero } from '@/components/ui/PageHero';
import { AboutClientView } from './AboutClientView';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const [about, profile] = await Promise.all([getAboutSettings(), getContactSettings()]);
  const title = about.seo.metaTitle || `${profile.companyName} | About Us`;
  const description = about.seo.metaDescription || about.hero.description;

  return {
    title,
    description,
    keywords: about.seo.keywords,
    openGraph: {
      title,
      description,
      siteName: profile.companyName,
      ...(about.seo.ogImage ? { images: [about.seo.ogImage] } : {}),
    },
  };
}

export default async function AboutUsPage() {
  const [settings, profile, brands, aboutGallery] = await Promise.all([
    getAboutSettings(),
    getContactSettings(),
    getPublicBrands(),
    getPublicPageGallery('about'),
  ]);
  const offices = profile.offices
    .filter((office) => office.isActive)
    .sort((a, b) => a.order - b.order);
  const profileLocations = offices.length
    ? offices
    : profile.address || profile.city || profile.country
      ? [{
          id: 'profile-address',
          title: profile.companyName,
          address: [profile.address, profile.city, profile.country].filter(Boolean).join(', '),
          businessHours: profile.businessHours,
          isActive: true,
          order: 1,
        }]
      : [];

  const heroSlides = aboutGallery.map((img) => img.url).filter(Boolean);
  const topHeroImage = heroSlides[0] || settings.hero.image || '';
  const aboutHeroImage = settings.hero.image || heroSlides[0] || '';

  return (
    <>
      <PageHero
        badge={settings.hero.badge || 'About Us'}
        title={settings.hero.title}
        subtitle={settings.hero.subtitle || settings.hero.description}
        image={topHeroImage}
        slides={heroSlides}
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'About Us' }]}
        ctaText="Contact Us"
        ctaLink="/contact-us"
      />
      <AboutClientView
        settings={settings}
        profileLocations={profileLocations}
        mapLink={profile.mapLink}
        heroImage={aboutHeroImage}
      />
      <ClientLogos brands={brands} variant="cards" />
    </>
  );
}
