import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { DM_Sans, Inter, Outfit } from 'next/font/google';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { SiteContentSync } from '@/components/providers/SiteContentSync';
import { ModalProvider } from '@/lib/context/ModalContext';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { PublicSiteChrome } from '@/components/layout/PublicSiteChrome';
import { QuoteModal } from '@/components/modals/QuoteModal';
import { FloatingScrollBtns } from '@/components/layout/FloatingScrollBtns';
import { MobileQuickActions } from '@/components/layout/MobileQuickActions';
import { JsonLd } from '@/components/seo/JsonLd';
import { getSeoSettings, buildOrganizationJsonLd, buildWebSiteJsonLd } from '@/lib/seo';
import { getContactSettings } from '@/lib/contact';
import { getPublicPageGallery, getPublicServices } from '@/lib/cms';
import { isMongoConnected } from '@/lib/db/mongodb';

import './globals.css';

const dmSans = DM_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-body',
  fallback: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Arial', 'sans-serif'],
});

const outfit = Outfit({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-heading',
  fallback: ['var(--font-body)', 'system-ui', 'sans-serif'],
});

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-badge',
  fallback: ['var(--font-body)', 'system-ui', 'sans-serif'],
});

const baseMetadata: Metadata = {
  metadataBase: new URL('https://ikoniz.com'),
  title: 'Ikoniz Limited | Professional Photo Retouching & Post-Production Studio',
  description:
    'Premier high-end photo retouching atelier specializing in editorial beauty, specular jewelry macro, ghost mannequin apparel, and calibrated commercial color grading.',
  keywords: [
    'Photo Retouching',
    'High-End Beauty Retouching',
    'Jewelry Retouching',
    'Ghost Mannequin',
    'Clipping Path',
    'Color Correction',
    'E-Commerce Photo Editing',
    'Commercial Post-Production',
    'Ikoniz Limited',
  ],
  authors: [{ name: 'Ikoniz Limited' }],
  icons: { icon: '/favicon.svg', shortcut: '/favicon.svg' },
  openGraph: {
    title: 'Ikoniz Limited | High-End Photo Retouching Studio',
    description:
      'Pixel-perfect photo retouching with non-destructive skin texture preservation and calibrated color grading for global photographers and luxury brands.',
    url: 'https://ikoniz.com',
    siteName: 'Ikoniz Limited',
    locale: 'en_US',
    type: 'website',
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const contactSettings = await getContactSettings().catch(() => null);
  const companyName = contactSettings?.companyName || 'Ikoniz Limited';
  const description = contactSettings?.shortDescription ?? String(baseMetadata.description);
  const favicon = contactSettings?.favicon || '/favicon.svg';

  return {
    ...baseMetadata,
    title: `${companyName} | Professional Photo Retouching & Post-Production Studio`,
    description,
    authors: [{ name: companyName }],
    icons: { icon: favicon, shortcut: favicon },
    openGraph: {
      ...baseMetadata.openGraph,
      title: `${companyName} | High-End Photo Retouching Studio`,
      description,
      siteName: companyName,
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const requestHeaders = await headers();
  const nonce = requestHeaders.get('x-nonce') || undefined;

  const [seoSettings, contactSettings, services, homeGallery] = await Promise.all([
    getSeoSettings().catch(() => null),
    getContactSettings().catch(() => null),
    getPublicServices(),
    getPublicPageGallery('home').catch(() => []),
  ]);
  const footerGalleryImages = homeGallery.map((img) => img.url);
  const jsonLdData = seoSettings
    ? [buildOrganizationJsonLd(seoSettings), buildWebSiteJsonLd(seoSettings)]
    : null;

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${dmSans.variable} ${outfit.variable} ${inter.variable}`}
      suppressHydrationWarning
    >
      <head>
        {jsonLdData && <JsonLd data={jsonLdData} nonce={nonce} />}
      </head>
      <body
        className="min-h-screen flex flex-col font-body antialiased selection:bg-sky-500 selection:text-white"
        suppressHydrationWarning
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
          nonce={nonce}
        >
          <SiteContentSync initialDbConnected={isMongoConnected()} />
          <ModalProvider>
            <PublicSiteChrome>
              <Header initialSettings={contactSettings || undefined} />
            </PublicSiteChrome>
            <div className="flex-1 min-w-0 overflow-x-clip">
              {children}
            </div>
            <PublicSiteChrome>
              <Footer
                initialSettings={contactSettings || undefined}
                initialServices={services}
                galleryImages={footerGalleryImages}
              />
              <QuoteModal defaultEmail={contactSettings?.primaryEmail} />
              <FloatingScrollBtns />
              <MobileQuickActions initialSettings={contactSettings || undefined} />
            </PublicSiteChrome>
          </ModalProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
