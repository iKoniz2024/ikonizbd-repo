import type { Metadata } from 'next';
import { getSeoCollection, SeoSettingsDoc, SeoPageItemDoc } from '@/lib/db/mongodb';
import { getOrSetCache } from './cache';

export interface PageSeoConfig {
  path: string;
  pageName: string;
  title: string;
  description: string;
  canonicalUrl?: string;
  keywords?: string[];
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
  twitterCard?: 'summary_large_image' | 'summary';
  noIndex?: boolean;
  noFollow?: boolean;
  changeFrequency?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority?: number;
  updatedAt?: string;
}

export interface DefaultSeoConfig {
  siteName: string;
  siteUrl: string;
  titleTemplate: string;
  defaultTitle: string;
  defaultDescription: string;
  defaultKeywords: string[];
  defaultOgImage?: string;
  twitterCard: 'summary_large_image' | 'summary';
  twitterHandle?: string;
  defaultRobots: {
    index: boolean;
    follow: boolean;
  };
}

export interface RobotsConfig {
  allowAll: boolean;
  disallowedPaths: string[];
  customRules?: string;
}

export interface StructuredDataConfig {
  organization: {
    name: string;
    legalName: string;
    url: string;
    logo: string;
    description: string;
    email: string;
    telephone: string;
    address: {
      streetAddress: string;
      addressLocality: string;
      addressRegion: string;
      postalCode: string;
      addressCountry: string;
    };
    sameAs: string[];
  };
}

export interface SeoSettings {
  _id?: string;
  key: 'seo_settings';
  defaultSeo: DefaultSeoConfig;
  pages: Record<string, PageSeoConfig>;
  robots: RobotsConfig;
  structuredData: StructuredDataConfig;
  updatedAt: string;
}

export const DEFAULT_PAGES_SEO: Record<string, PageSeoConfig> = {
  '/': {
    path: '/',
    pageName: 'Homepage',
    title: 'Ikoniz Limited - Professional Photo Retouching & Post-Production Studio',
    description:
      'Premier high-end photo retouching atelier specializing in editorial beauty, specular jewelry macro, ghost mannequin apparel, and calibrated commercial color grading.',
    keywords: [
      'photo retouching studio',
      'beauty retouching',
      'jewelry retouching',
      'ghost mannequin',
      'clipping path',
      'commercial post production',
      'color grading',
      'Ikoniz Limited',
    ],
    canonicalUrl: 'https://ikoniz.com/',
    ogTitle: 'Ikoniz Limited | High-End Photo Retouching Studio',
    ogDescription:
      'Pixel-perfect photo retouching with non-destructive skin texture preservation and calibrated color grading for global photographers and luxury brands.',
    ogImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=80',
    twitterTitle: 'Ikoniz Limited - Photo Retouching Studio',
    twitterDescription:
      'High-end photo retouching, specular jewelry macro, ghost mannequin, and calibrated color grading.',
    twitterImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=80',
    twitterCard: 'summary_large_image',
    noIndex: false,
    noFollow: false,
    changeFrequency: 'daily',
    priority: 1.0,
  },
  '/services': {
    path: '/services',
    pageName: 'Services & Pricing',
    title: 'Retouching Disciplines & Capabilities | Ikoniz Limited',
    description:
      'Explore our full suite of photo retouching disciplines: high-fashion editorial beauty, ghost mannequin apparel, specular jewelry macro, and calibrated color grading.',
    keywords: [
      'retouching services',
      'beauty retouching',
      'jewelry macro retouching',
      'ghost mannequin service',
      'clipping path service',
    ],
    canonicalUrl: 'https://ikoniz.com/services',
    ogTitle: 'Retouching Disciplines & Capabilities | Ikoniz Limited',
    ogDescription:
      'Professional post-production services including Pro Beauty, Specular Jewelry Macro, Ghost Mannequin Apparel, and Calibrated Color Grading.',
    ogImage: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1200&q=80',
    twitterTitle: 'Retouching Services | Ikoniz Limited',
    twitterDescription: 'Professional photo retouching and color grading disciplines.',
    twitterImage: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1200&q=80',
    twitterCard: 'summary_large_image',
    noIndex: false,
    noFollow: false,
    changeFrequency: 'weekly',
    priority: 0.9,
  },
  '/portfolio': {
    path: '/portfolio',
    pageName: 'Portfolio Showcase',
    title: 'Portfolio & Retouching Showcase | Ikoniz Limited',
    description:
      'Inspect pixel-perfect Before & After retouching transformations across Pro Beauty skin, luxury jewelry macro, ghost mannequin, and commercial fashion.',
    keywords: [
      'retouching portfolio',
      'before after retouching',
      'beauty retouching samples',
      'jewelry retouching showcase',
    ],
    canonicalUrl: 'https://ikoniz.com/portfolio',
    ogTitle: 'Portfolio & Retouching Showcase | Ikoniz Limited',
    ogDescription:
      'Live interactive Before & After sliders across beauty skin texture, specular jewelry, and ghost mannequin apparel.',
    ogImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=80',
    twitterTitle: 'Retouching Portfolio | Ikoniz Limited',
    twitterDescription: 'Inspect pixel-perfect Before & After transformations across our core retouching disciplines.',
    twitterImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=80',
    twitterCard: 'summary_large_image',
    noIndex: false,
    noFollow: false,
    changeFrequency: 'weekly',
    priority: 0.9,
  },
  '/pricing': {
    path: '/pricing',
    pageName: 'Pricing & Packages',
    title: 'Pricing & Transparent Rates | Ikoniz Limited - Commercial Retouching',
    description:
      'Explore transparent per-photo rates and batch volume discounts. Starting from $0.25/image with dedicated 12-24h turnaround.',
    keywords: [
      'photo retouching pricing',
      'retouching cost per image',
      'clipping path rates',
      'jewelry retouching price',
      'commercial retouching packages',
    ],
    canonicalUrl: 'https://ikoniz.com/pricing',
    ogTitle: 'Transparent Retouching Pricing & Packages | Ikoniz Limited',
    ogDescription:
      'Starting from only $0.25 per photo. Dedicated 12-24h turnaround and batch volume discounts.',
    ogImage: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=80',
    twitterTitle: 'Retouching Pricing | Ikoniz Limited',
    twitterDescription: 'Transparent per-photo rates starting from $0.25 with dedicated 12-24h turnaround.',
    twitterImage: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=80',
    twitterCard: 'summary_large_image',
    noIndex: false,
    noFollow: false,
    changeFrequency: 'weekly',
    priority: 0.8,
  },
  '/about-us': {
    path: '/about-us',
    pageName: 'About Us',
    title: 'About Us | Ikoniz Limited - The High-End Retouching Atelier',
    description:
      'Learn about Ikoniz Limited, our 24/7 post-production studio floor in Dhaka, client support office in Wyoming, USA, and our commitment to non-destructive craftsmanship.',
    keywords: [
      'about ikoniz limited',
      'photo retouching atelier',
      'retouching studio dhaka',
      'editorial retouching team',
      'wyoming retouching studio',
    ],
    canonicalUrl: 'https://ikoniz.com/about-us',
    ogTitle: 'About Us | Ikoniz Limited - The Retouching Atelier',
    ogDescription:
      'Learn about our 24-hour post-production studio floor in Dhaka and our client success office in Sheridan, Wyoming.',
    ogImage: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1200&q=80',
    twitterTitle: 'About Ikoniz Limited',
    twitterDescription: 'Dedicated post-production atelier preserving authentic skin micro-textures and non-destructive pixel perfection.',
    twitterImage: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1200&q=80',
    twitterCard: 'summary_large_image',
    noIndex: false,
    noFollow: false,
    changeFrequency: 'monthly',
    priority: 0.8,
  },
  '/contact-us': {
    path: '/contact-us',
    pageName: 'Contact Us',
    title: 'Contact Us & Quote Request | Ikoniz Limited',
    description:
      'Get in touch with our lead retouchers. Send your project brief, request a custom quote, or contact our 24/7 production desk directly.',
    keywords: [
      'contact ikoniz',
      'retouching quote',
      'dhaka studio address',
      'wyoming office phone',
    ],
    canonicalUrl: 'https://ikoniz.com/contact-us',
    ogTitle: 'Contact Ikoniz Limited | 24/7 Retouching Desk',
    ogDescription:
      'Connect with senior retouchers and production managers. Fast quote response within 45 minutes.',
    ogImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1200&q=80',
    twitterTitle: 'Contact Ikoniz Limited',
    twitterDescription: '24/7 direct client support via email, phone, and WhatsApp.',
    twitterImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1200&q=80',
    twitterCard: 'summary_large_image',
    noIndex: false,
    noFollow: false,
    changeFrequency: 'monthly',
    priority: 0.8,
  },
  '/privacy': {
    path: '/privacy',
    pageName: 'Privacy Policy & NDA',
    title: 'Privacy Policy & NDA Confidentiality | Ikoniz Limited',
    description:
      'Learn about Ikoniz Limited’s strict privacy policy, data security protocols, and client non-disclosure protections for digital development projects.',
    keywords: ['privacy policy', 'client nda', 'data security', 'confidentiality agreement'],
    canonicalUrl: 'https://ikoniz.com/privacy',
    ogTitle: 'Privacy Policy & Client NDA Protections | Ikoniz Limited',
    ogDescription: 'Strict ISO-standard asset security and signed non-disclosure confidentiality for every project.',
    twitterCard: 'summary',
    noIndex: false,
    noFollow: false,
    changeFrequency: 'yearly',
    priority: 0.4,
  },
  '/terms': {
    path: '/terms',
    pageName: 'Terms of Service',
    title: 'Terms of Service | Ikoniz Limited',
    description:
      'Review the commercial terms of service, payment options, turnaround guarantees, and SLA policies for Ikoniz Limited digital services.',
    keywords: ['terms of service', 'sla guarantee', 'commercial agreement'],
    canonicalUrl: 'https://ikoniz.com/terms',
    ogTitle: 'Terms of Service | Ikoniz Limited',
    ogDescription: 'Guaranteed quality, sprint commitments, and transparent commercial service terms.',
    twitterCard: 'summary',
    noIndex: false,
    noFollow: false,
    changeFrequency: 'yearly',
    priority: 0.4,
  },
};

export const DEFAULT_SEO_SETTINGS: SeoSettings = {
  key: 'seo_settings',
  defaultSeo: {
    siteName: 'Ikoniz Limited',
    siteUrl: 'https://ikoniz.com',
    titleTemplate: '%s | Ikoniz Limited',
    defaultTitle: 'Ikoniz Limited - Professional Photo Retouching & Post-Production Studio',
    defaultDescription:
      'Premier high-end photo retouching atelier specializing in editorial beauty, specular jewelry macro, ghost mannequin apparel, and calibrated commercial color grading.',
    defaultKeywords: [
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
    defaultOgImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=80',
    twitterCard: 'summary_large_image',
    twitterHandle: '@ikonizlimited',
    defaultRobots: {
      index: true,
      follow: true,
    },
  },
  pages: DEFAULT_PAGES_SEO,
  robots: {
    allowAll: true,
    disallowedPaths: ['/admin', '/api'],
    customRules: '',
  },
  structuredData: {
    organization: {
      name: 'Ikoniz Limited',
      legalName: 'Ikoniz Limited LLC',
      url: 'https://ikoniz.com',
      logo: 'https://ikoniz.com/favicon.svg',
      description:
        'Premier high-end photo retouching atelier specializing in editorial beauty, specular jewelry macro, ghost mannequin apparel, and calibrated commercial color grading.',
      email: 'contact@ikoniz.com',
      telephone: '+1-307-200-8440',
      address: {
        streetAddress: '1309 Coffeen Avenue STE 1200',
        addressLocality: 'Sheridan',
        addressRegion: 'WY',
        postalCode: '82801',
        addressCountry: 'US',
      },
      sameAs: [
        'https://linkedin.com/company/ikoniz-limited',
        'https://facebook.com/ikonizlimited',
        'https://instagram.com/ikonizlimited',
        'https://twitter.com/ikonizlimited',
      ],
    },
  },
  updatedAt: new Date().toISOString(),
};

export function isValidUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function cleanKeywords(input: string[] | string | undefined): string[] {
  if (!input) return [];
  if (Array.isArray(input)) {
    return input.map((k) => k.trim()).filter((k) => k.length > 0);
  }
  return input
    .split(',')
    .map((k) => k.trim())
    .filter((k) => k.length > 0);
}

/**
 * Fetch centralized SEO settings from MongoDB, auto-seeding if not yet initialized.
 */
export async function getSeoSettings(): Promise<SeoSettings> {
  return getOrSetCache('seo_settings', 3600, async () => {
    try {
      const col = await getSeoCollection();
      const doc = await col.findOne({ key: 'seo_settings' });

      if (!doc) {
        console.log('[SEO CMS] Auto-seeding default SEO settings in MongoDB...');
        const now = new Date();
        const initialDoc: SeoSettingsDoc = {
          key: 'seo_settings',
          defaultSeo: DEFAULT_SEO_SETTINGS.defaultSeo,
          pages: DEFAULT_SEO_SETTINGS.pages as Record<string, SeoPageItemDoc>,
          robots: DEFAULT_SEO_SETTINGS.robots,
          structuredData: DEFAULT_SEO_SETTINGS.structuredData,
          updatedAt: now,
        };

        await col.insertOne(initialDoc);
        return DEFAULT_SEO_SETTINGS;
      }

      // Merge stored pages with any default missing pages so new routes always appear
      const mergedPages: Record<string, PageSeoConfig> = { ...DEFAULT_PAGES_SEO };
      if (doc.pages && typeof doc.pages === 'object') {
        for (const [pathKey, pageData] of Object.entries(doc.pages)) {
          mergedPages[pathKey] = {
            ...(DEFAULT_PAGES_SEO[pathKey] || {}),
            ...pageData,
            path: pathKey,
            keywords: Array.isArray(pageData.keywords) ? pageData.keywords : DEFAULT_PAGES_SEO[pathKey]?.keywords || [],
          };
        }
      }

      return {
        _id: doc._id?.toString(),
        key: 'seo_settings',
        defaultSeo: {
          ...DEFAULT_SEO_SETTINGS.defaultSeo,
          ...(doc.defaultSeo || {}),
          defaultKeywords: Array.isArray(doc.defaultSeo?.defaultKeywords)
            ? doc.defaultSeo.defaultKeywords
            : DEFAULT_SEO_SETTINGS.defaultSeo.defaultKeywords,
        },
        pages: mergedPages,
        robots: {
          ...DEFAULT_SEO_SETTINGS.robots,
          ...(doc.robots || {}),
        },
        structuredData: {
          organization: {
            ...DEFAULT_SEO_SETTINGS.structuredData.organization,
            ...(doc.structuredData?.organization || {}),
            address: {
              ...DEFAULT_SEO_SETTINGS.structuredData.organization.address,
              ...(doc.structuredData?.organization?.address || {}),
            },
            sameAs: Array.isArray(doc.structuredData?.organization?.sameAs)
              ? doc.structuredData.organization.sameAs
              : DEFAULT_SEO_SETTINGS.structuredData.organization.sameAs,
          },
        },
        updatedAt: doc.updatedAt?.toISOString?.() || new Date().toISOString(),
      };
    } catch (err) {
      console.warn('[SEO CMS] MongoDB query failed, using static fallback:', err);
      throw err;
    }
  }, DEFAULT_SEO_SETTINGS);
}

/**
 * Generate Next.js Metadata for any public page using centralized MongoDB SEO settings.
 */
export async function generatePageMetadata(
  path: string,
  fallback?: Partial<Metadata>
): Promise<Metadata> {
  try {
    const settings = await getSeoSettings();
    const page = settings.pages[path] || DEFAULT_PAGES_SEO[path];
    const defaultSeo = settings.defaultSeo;

    const title = page?.title || defaultSeo.defaultTitle;
    const description = page?.description || defaultSeo.defaultDescription;
    const keywords = page?.keywords && page.keywords.length > 0 ? page.keywords : defaultSeo.defaultKeywords;

    const canonicalUrl = page?.canonicalUrl || `${defaultSeo.siteUrl}${path === '/' ? '' : path}`;
    const ogImage = page?.ogImage || defaultSeo.defaultOgImage;
    const ogTitle = page?.ogTitle || title;
    const ogDescription = page?.ogDescription || description;

    const twitterImage = page?.twitterImage || ogImage;
    const twitterTitle = page?.twitterTitle || ogTitle;
    const twitterDescription = page?.twitterDescription || ogDescription;
    const twitterCard = page?.twitterCard || defaultSeo.twitterCard || 'summary_large_image';

    const isNoIndex = page?.noIndex === true || !defaultSeo.defaultRobots.index;
    const isNoFollow = page?.noFollow === true || !defaultSeo.defaultRobots.follow;

    return {
      title,
      description,
      keywords,
      alternates: {
        canonical: canonicalUrl,
      },
      robots: {
        index: !isNoIndex,
        follow: !isNoFollow,
        googleBot: {
          index: !isNoIndex,
          follow: !isNoFollow,
          'max-image-preview': 'large',
          'max-snippet': -1,
        },
      },
      openGraph: {
        title: ogTitle,
        description: ogDescription,
        url: canonicalUrl,
        siteName: defaultSeo.siteName,
        locale: 'en_US',
        type: 'website',
        images: ogImage
          ? [
              {
                url: ogImage,
                width: 1200,
                height: 630,
                alt: ogTitle,
              },
            ]
          : undefined,
      },
      twitter: {
        card: twitterCard,
        title: twitterTitle,
        description: twitterDescription,
        site: defaultSeo.twitterHandle,
        creator: defaultSeo.twitterHandle,
        images: twitterImage ? [twitterImage] : undefined,
      },
      ...fallback,
    };
  } catch (err) {
    console.warn(`[SEO CMS] Failed to generate metadata for ${path}:`, err);
    return {
      title: 'Ikoniz Limited | Professional Photo Retouching Studio',
      description: 'High-end photo retouching, non-destructive skin texture preservation, and commercial color grading.',
      ...fallback,
    };
  }
}

/**
 * Generate Organization & WebSite JSON-LD Structured Data
 */
export function buildOrganizationJsonLd(settings: SeoSettings) {
  const org = settings.structuredData.organization;
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': `${org.url}#organization`,
    name: org.name,
    legalName: org.legalName,
    url: org.url,
    logo: org.logo,
    image: settings.defaultSeo.defaultOgImage || org.logo,
    description: org.description,
    email: org.email,
    telephone: org.telephone,
    priceRange: '$$',
    address: {
      '@type': 'PostalAddress',
      streetAddress: org.address.streetAddress,
      addressLocality: org.address.addressLocality,
      addressRegion: org.address.addressRegion,
      postalCode: org.address.postalCode,
      addressCountry: org.address.addressCountry,
    },
    sameAs: org.sameAs.filter((s) => isValidUrl(s)),
  };
}

export function buildWebSiteJsonLd(settings: SeoSettings) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${settings.defaultSeo.siteUrl}#website`,
    url: settings.defaultSeo.siteUrl,
    name: settings.defaultSeo.siteName,
    description: settings.defaultSeo.defaultDescription,
    publisher: {
      '@id': `${settings.structuredData.organization.url}#organization`,
    },
  };
}

export function buildBreadcrumbJsonLd(
  path: string,
  pageName: string,
  siteUrl: string = 'https://ikoniz.com'
) {
  if (path === '/' || path === '') return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: siteUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: pageName,
        item: `${siteUrl}${path}`,
      },
    ],
  };
}
