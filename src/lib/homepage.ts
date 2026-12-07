import { Db, ObjectId } from 'mongodb';
import { connectDB } from './db/mongodb';
import { getOrSetCache } from './cache';

export interface SectionConfig {
  id: 'hero' | 'beforeAfter' | 'services' | 'whyUs' | 'process' | 'portfolio' | 'testimonials' | 'stats' | 'finalCta';
  name: string;
  enabled: boolean;
  order: number;
}

export interface ProcessStep {
  id?: string;
  step: string;
  title: string;
  desc: string;
  icon?: string;
  image?: string;
  order?: number;
  isActive?: boolean;
}

export interface ProcessSettings {
  badge: string;
  title: string;
  subtitle: string;
  ctaText?: string;
  ctaLink?: string;
  steps: ProcessStep[];
}

export interface BeforeAfterGalleryItem {
  id: string;
  title: string;
  beforeImage: string;
  afterImage: string;
  beforeLabel: string;
  afterLabel: string;
  isActive: boolean;
  order: number;
}

export interface HomepageSettings {
  _id?: ObjectId | string;
  key: 'homepage_settings';
  dynamicSectionsVersion?: number;
  seo: {
    metaTitle: string;
    metaDescription: string;
    keywords: string[];
    ogImage?: string;
  };
  hero: {
    badge: string;
    title: string;
    titleHighlight: string;
    subtitle: string;
    primaryCtaText: string;
    secondaryCtaText: string;
    secondaryCtaLink: string;
    heroImage?: string;
    trustBadges: { title: string; subtitle: string }[];
  };
  beforeAfter: {
    title: string;
    subtitle: string;
    beforeImage: string;
    afterImage: string;
    beforeLabel: string;
    afterLabel: string;
    items?: BeforeAfterGalleryItem[];
  };
  stats: {
    value: string;
    label: string;
    description?: string;
  }[];
  whyUs: {
    badge: string;
    title: string;
    subtitle: string;
  };
  process: ProcessSettings;
  testimonials: {
    badge: string;
    title: string;
    subtitle: string;
    items: {
      quote: string;
      author: string;
      role: string;
      company: string;
      avatar: string;
      rating: number;
    }[];
  };
  clientLogos: {
    name: string;
    logoUrl?: string;
  }[];
  finalCta: {
    badge: string;
    title: string;
    description: string;
    primaryBtnText: string;
    secondaryBtnText: string;
    email: string;
  };
  socialLinks: {
    facebook?: string;
    instagram?: string;
    linkedin?: string;
    twitter?: string;
    whatsapp?: string;
  };
  sections: SectionConfig[];
  updatedAt: string | Date;
}

export const DEFAULT_HOMEPAGE_SETTINGS: HomepageSettings = {
  key: 'homepage_settings',
  seo: {
    metaTitle: 'Ikoniz Limited - Professional Photo Retouching & Post-Production Studio',
    metaDescription: 'Premier high-end photo retouching atelier specializing in editorial beauty, specular jewelry macro, ghost mannequin apparel, and calibrated commercial color grading.',
    keywords: ['photo retouching studio', 'beauty retouching', 'jewelry retouching', 'ghost mannequin', 'clipping path', 'commercial post production', 'color grading'],
    ogImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=80',
  },
  hero: {
    badge: 'Haute Post-Production',
    title: 'Elevate Your Imagery With',
    titleHighlight: 'Master Photo Retouching',
    subtitle: 'Pixel-perfect post-production for high-fashion editorial, commercial e-commerce, and luxury jewelry brands.',
    primaryCtaText: 'Get a Quote',
    secondaryCtaText: 'Explore Portfolio & Disciplines',
    secondaryCtaLink: '/portfolio',
    heroImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=80',
    trustBadges: [
      { title: 'Quality SLA', subtitle: 'Pixel-level precision' },
      { title: 'Rapid Execution', subtitle: '12-24h turnaround' },
      { title: 'Enterprise NDA', subtitle: 'Strict confidentiality' },
      { title: 'Dedicated Talent', subtitle: 'Senior retouchers' },
    ],
  },
  beforeAfter: {
    title: 'Quality & Precision Inspection',
    subtitle: 'Drag to inspect non-destructive skin texture and color calibration.',
    beforeImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=80',
    afterImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=80',
    beforeLabel: 'Raw Studio',
    afterLabel: 'Master Grade',
  },
  stats: [
    { value: '1,500+', label: 'Projects Delivered', description: 'Zero compromise on quality' },
    { value: '99.8%', label: 'First-Pass Approval', description: 'Dual-calibrated QA' },
    { value: '12-24h', label: 'Average Turnaround', description: 'Around-the-clock shift' },
    { value: '15+', label: 'Years Combined Expertise', description: 'High-end photo retouching' },
  ],
  whyUs: {
    badge: 'Why Us',
    title: 'Why Choose Ikoniz Limited',
    subtitle: 'Precision retouching, non-destructive layers, and fast turnarounds for your visual catalog.',
  },
  process: {
    badge: 'How It Works',
    title: 'Our 4-Step Production Process',
    subtitle: 'From RAW image upload to expert color grading and calibrated delivery.',
    ctaText: '',
    ctaLink: 'quote-modal',
    steps: [
      { id: 'step_1', step: '01', title: 'RAW Image Upload & Brief', desc: 'Share your RAW files, moodboards, or clipping instructions via Dropbox, Drive, or WeTransfer.', icon: 'Upload', order: 1, isActive: true },
      { id: 'step_2', step: '02', title: 'Instant Quote & Review', desc: 'Our team reviews your brief, sends a clear per-image quote, and confirms delivery timing.', icon: 'Sliders', order: 2, isActive: true },
      { id: 'step_3', step: '03', title: 'Precision Atelier Post-Production', desc: 'Senior retouchers handle skin texture preservation, dodge & burn, and product polishing.', icon: 'Sparkles', order: 3, isActive: true },
      { id: 'step_4', step: '04', title: 'Calibrated QA & Master Delivery', desc: 'Every image passes color-calibrated QA inspection before final TIFF, PSD, or JPEG delivery.', icon: 'CheckCircle2', order: 4, isActive: true },
    ],
  },
  testimonials: {
    badge: 'Testimonials',
    title: 'What Our Clients Say',
    subtitle: 'Trusted by fashion labels, luxury brands, and e-commerce teams worldwide.',
    items: [
      {
        quote: 'Ikoniz retouched our seasonal editorial while preserving natural skin texture without over-smoothing. Outstanding quality.',
        author: 'Elena Rostova',
        role: 'Senior Art Director',
        company: 'Vogue & Harper Luxury, Paris',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        rating: 5,
      },
      {
        quote: 'Their jewelry macro retouching is unmatched. Diamonds sparkle with specular fire, metal grain reflections are flawless, and dust particles were completely eliminated across 400 catalog shots.',
        author: 'Marcus Vance',
        role: 'Head of Brand Imagery',
        company: 'Vance Haute Horlogerie, Geneva',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
        rating: 5,
      },
      {
        quote: 'Our garment catalog conversion jumped 35% after adopting their ghost mannequin composite workflows. Perfect 3D inner neckline symmetry and wrinkle smoothing on every single item.',
        author: 'Chloe Zhang',
        role: 'E-Commerce Studio Lead',
        company: 'Silk & Linen Apparel, London',
        avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80',
        rating: 5,
      },
    ],
  },
  clientLogos: [
    { name: 'Nordic Apparel' },
    { name: 'Vance Luxury Studio' },
    { name: 'Silk & Linen Goods' },
    { name: 'Timepiece Journal' },
    { name: 'Metropolitan Fashion' },
  ],
  finalCta: {
    badge: 'Get Started',
    title: 'Ready to Elevate Your Visual Standards?',
    description: 'Request a custom batch quote for your upcoming catalog or campaign.',
    primaryBtnText: 'Get a Quote',
    secondaryBtnText: 'Email info@ikoniz.com',
    email: 'info@ikoniz.com',
  },
  socialLinks: {
    facebook: 'https://facebook.com/ikonizlimited',
    instagram: 'https://instagram.com/ikonizlimited',
    linkedin: 'https://linkedin.com/company/ikoniz-limited',
    whatsapp: '+8801720547987',
  },
  sections: [
    { id: 'hero', name: 'Hero Banner', enabled: true, order: 1 },
    { id: 'stats', name: 'Studio Statistics', enabled: true, order: 2 },
    { id: 'whyUs', name: 'Studio Story & About Intro', enabled: true, order: 3 },
    { id: 'beforeAfter', name: 'Quality Inspection Slider', enabled: true, order: 4 },
    { id: 'services', name: 'Core Digital & Creative Services', enabled: true, order: 5 },
    { id: 'portfolio', name: 'Portfolio Showcase Grid', enabled: true, order: 6 },
    { id: 'process', name: 'Production Workflow', enabled: true, order: 7 },
    { id: 'testimonials', name: 'Client Testimonials', enabled: true, order: 8 },
    { id: 'finalCta', name: 'Final Conversion CTA', enabled: true, order: 9 },
  ],
  dynamicSectionsVersion: 3,
  updatedAt: new Date().toISOString(),
};

const DYNAMIC_HOMEPAGE_SECTION_IDS = new Set<SectionConfig['id']>([
  'hero',
  'whyUs',
  'stats',
  'services',
  'beforeAfter',
  'portfolio',
  'process',
  'testimonials',
  'finalCta',
]);

function getHomepageSections(sections?: SectionConfig[], version?: number): SectionConfig[] {
  if (version !== 3 || !Array.isArray(sections) || sections.length === 0) {
    return DEFAULT_HOMEPAGE_SETTINGS.sections;
  }

  const orderedExisting = [...sections]
    .filter((section) => DYNAMIC_HOMEPAGE_SECTION_IDS.has(section.id))
    .sort((a, b) => a.order - b.order);

  const existingIds = new Set(orderedExisting.map((section) => section.id));
  const missingDefaults = DEFAULT_HOMEPAGE_SETTINGS.sections.filter(
    (section) => !existingIds.has(section.id)
  );

  return [...orderedExisting, ...missingDefaults].map((section, index) => ({
    ...section,
    order: index + 1,
  }));
}

function getBeforeAfterSettings(
  settings?: HomepageSettings['beforeAfter']
): HomepageSettings['beforeAfter'] {
  const merged = {
    ...DEFAULT_HOMEPAGE_SETTINGS.beforeAfter,
    ...(settings || {}),
  };

  if (Array.isArray(settings?.items)) {
    return {
      ...merged,
      items: settings.items.map((item, index) => ({
        ...item,
        id: item.id || `before-after-${index + 1}`,
        title: item.title || `Before & After ${index + 1}`,
        beforeImage: item.beforeImage || '',
        afterImage: item.afterImage || '',
        beforeLabel: item.beforeLabel || 'Before',
        afterLabel: item.afterLabel || 'After',
        isActive: item.isActive !== false,
        order: typeof item.order === 'number' ? item.order : index + 1,
      })),
    };
  }

  const legacyPairIsDefault =
    (!settings?.beforeImage || settings.beforeImage === DEFAULT_HOMEPAGE_SETTINGS.beforeAfter.beforeImage) &&
    (!settings?.afterImage || settings.afterImage === DEFAULT_HOMEPAGE_SETTINGS.beforeAfter.afterImage);
  const hasLegacyPair = Boolean(settings?.beforeImage && settings.afterImage && !legacyPairIsDefault);

  return {
    ...merged,
    items: hasLegacyPair
      ? [{
          id: 'legacy-before-after',
          title: settings?.title || 'Before & After',
          beforeImage: settings!.beforeImage,
          afterImage: settings!.afterImage,
          beforeLabel: settings?.beforeLabel || 'Before',
          afterLabel: settings?.afterLabel || 'After',
          isActive: true,
          order: 1,
        }]
      : [],
  };
}

/**
 * Retrieves homepage settings from MongoDB with automatic seeding and fallback
 */
export async function getHomepageSettings(): Promise<HomepageSettings> {
  return getOrSetCache('homepage_settings_v6', 3600, async () => {
    try {
      const db: Db = await connectDB();
      const col = db.collection<HomepageSettings>('homepage');

      const existing = await col.findOne({ key: 'homepage_settings' });
      let currentSettings: HomepageSettings;

      if (!existing) {
        // Auto-initialize default settings in database
        const initial = { ...DEFAULT_HOMEPAGE_SETTINGS, updatedAt: new Date() };
        const insertResult = await col.insertOne(initial);
        currentSettings = { ...initial, _id: insertResult.insertedId.toString() };
      } else {
        if (existing.dynamicSectionsVersion !== 3) {
          await col.updateOne(
            { key: 'homepage_settings' },
            {
              $set: {
                sections: DEFAULT_HOMEPAGE_SETTINGS.sections,
                dynamicSectionsVersion: 3,
                updatedAt: new Date(),
              },
            }
          );
          existing.sections = DEFAULT_HOMEPAGE_SETTINGS.sections;
          existing.dynamicSectionsVersion = 3;
        }
        currentSettings = {
          ...existing,
          _id: existing._id ? existing._id.toString() : undefined,
        };
      }

      return {
        ...DEFAULT_HOMEPAGE_SETTINGS,
        ...currentSettings,
        seo: { ...DEFAULT_HOMEPAGE_SETTINGS.seo, ...(currentSettings.seo || {}) },
        hero: {
          ...DEFAULT_HOMEPAGE_SETTINGS.hero,
          ...(currentSettings.hero || {}),
          primaryCtaText:
            currentSettings.hero?.primaryCtaText &&
            !currentSettings.hero.primaryCtaText.toLowerCase().includes('free test') &&
            !currentSettings.hero.primaryCtaText.toLowerCase().includes('free trial')
              ? currentSettings.hero.primaryCtaText
              : 'Get a Quote',
        },
        beforeAfter: getBeforeAfterSettings(currentSettings.beforeAfter),
        whyUs: { ...DEFAULT_HOMEPAGE_SETTINGS.whyUs, ...(currentSettings.whyUs || {}) },
        process: {
          ...DEFAULT_HOMEPAGE_SETTINGS.process,
          ...(currentSettings.process || {}),
          ctaText: currentSettings.process?.ctaText ?? '',
          steps:
            Array.isArray(currentSettings.process?.steps)
              ? currentSettings.process.steps.map((st, idx) => ({
                  id: st.id || `step_${idx + 1}`,
                  step: st.step || (idx < 9 ? `0${idx + 1}` : `${idx + 1}`),
                  title: (st.title || '')
                    .replace(/10 Free Test Edits/gi, 'Review')
                    .replace(/Free Trial/gi, 'Project Review'),
                  desc: (st.desc || '').replace(
                    /and retouch 10 test photos for free/gi,
                    'and confirm your turnaround schedule'
                  ),
                  icon:
                    st.icon ||
                    (idx === 0
                      ? 'Upload'
                      : idx === 1
                      ? 'Sliders'
                      : idx === 2
                      ? 'Sparkles'
                      : 'CheckCircle2'),
                  image: st.image || '',
                  order: typeof st.order === 'number' ? st.order : idx + 1,
                  isActive: st.isActive !== undefined ? Boolean(st.isActive) : true,
                }))
              : DEFAULT_HOMEPAGE_SETTINGS.process.steps,
        },
        testimonials: { ...DEFAULT_HOMEPAGE_SETTINGS.testimonials, ...(currentSettings.testimonials || {}) },
        finalCta: {
          ...DEFAULT_HOMEPAGE_SETTINGS.finalCta,
          ...(currentSettings.finalCta || {}),
          primaryBtnText:
            currentSettings.finalCta?.primaryBtnText &&
            !currentSettings.finalCta.primaryBtnText.toLowerCase().includes('free test') &&
            !currentSettings.finalCta.primaryBtnText.toLowerCase().includes('free trial')
              ? currentSettings.finalCta.primaryBtnText
              : 'Get a Quote',
          description: (
            currentSettings.finalCta?.description || DEFAULT_HOMEPAGE_SETTINGS.finalCta.description
          ).replace(/Claim your 10 free test edits today or request a custom batch quote/gi, 'Request a custom batch quote'),
        },
        socialLinks: { ...DEFAULT_HOMEPAGE_SETTINGS.socialLinks, ...(currentSettings.socialLinks || {}) },
        stats: Array.isArray(currentSettings.stats) ? currentSettings.stats : DEFAULT_HOMEPAGE_SETTINGS.stats,
        clientLogos: Array.isArray(currentSettings.clientLogos) ? currentSettings.clientLogos : DEFAULT_HOMEPAGE_SETTINGS.clientLogos,
        sections: getHomepageSections(currentSettings.sections, currentSettings.dynamicSectionsVersion),
        _id: currentSettings._id,
      };
    } catch (err) {
      console.warn('[Homepage CMS] MongoDB query failed, using default settings fallback:', err);
      throw err;
    }
  }, DEFAULT_HOMEPAGE_SETTINGS);
}
