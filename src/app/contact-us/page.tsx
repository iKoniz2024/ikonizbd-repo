import type { Metadata } from 'next';
import { ContactPageContent } from '@/components/contact/ContactPageContent';
import { getContactSettings } from '@/lib/contact';
import { getPublicPageGallery, getPublicServices } from '@/lib/cms';
import { generatePageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return generatePageMetadata('/contact-us');
}

export default async function ContactPage() {
  const [settings, galleryImages, services] = await Promise.all([
    getContactSettings(),
    getPublicPageGallery('contact'),
    getPublicServices(),
  ]);
  return (
    <ContactPageContent
      settings={settings}
      galleryImages={galleryImages}
      services={services.map((s) => ({ id: s._id || s.slug, title: s.title }))}
    />
  );
}