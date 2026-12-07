import { Db, ObjectId } from 'mongodb';
import { connectDB } from './db/mongodb';
import { getOrSetCache } from './cache';

export interface AboutSectionConfig {
  id: 'hero' | 'story' | 'missionVision' | 'values' | 'stats' | 'locations' | 'team' | 'cta';
  name: string;
  enabled: boolean;
  order: number;
}

export interface TeamMemberSocialLink {
  id: string;
  platform: string;
  url: string;
}

export interface TeamMember {
  id: string;
  name: string;
  designation: string;
  photo: string;
  bio: string;
  linkedin?: string;
  facebook?: string;
  instagram?: string;
  twitter?: string;
  email?: string;
  socialLinks?: TeamMemberSocialLink[];
}

export interface CompanyValue {
  id: string;
  title: string;
  description: string;
  icon?: string;
}

export interface StudioHighlight {
  id: string;
  details: string;
}

export interface AboutSettings {
  _id?: ObjectId | string;
  key: 'about_settings';
  seo: {
    metaTitle: string;
    metaDescription: string;
    keywords: string[];
    ogImage?: string;
  };
  hero: {
    badge: string;
    title: string;
    subtitle: string;
    description: string;
    image?: string;
  };
  story: {
    badge: string;
    title: string;
    content: string[];
    image?: string;
  };
  missionVision: {
    badge: string;
    missionTitle: string;
    missionDescription: string;
    missionImage?: string;
    visionTitle: string;
    visionDescription: string;
    visionImage?: string;
  };
  values: {
    badge: string;
    title: string;
    subtitle: string;
    items: CompanyValue[];
  };
  stats: {
    value: string;
    label: string;
    description?: string;
  }[];
  locations: {
    badge: string;
    title: string;
    subtitle: string;
    items: StudioHighlight[];
  };
  team: {
    badge: string;
    title: string;
    subtitle: string;
    members: TeamMember[];
  };
  cta: {
    title: string;
    description: string;
    btnText: string;
    btnLink: string;
  };
  sections: AboutSectionConfig[];
  updatedAt: string | Date;
}

export const DEFAULT_ABOUT_SETTINGS: AboutSettings = {
  key: 'about_settings',
  seo: {
    metaTitle: 'About Us | Ikoniz Limited - High-End Photo Retouching Atelier',
    metaDescription: 'Learn about Ikoniz Limited, our 24/7 post-production studio floor in Dhaka, client support office in Wyoming, USA, and our commitment to pixel perfection.',
    keywords: ['about ikoniz limited', 'photo retouching atelier', 'retouching studio', 'editorial skin retouch', 'jewelry retouching team', 'fashion post-production'],
    ogImage: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1200&q=80',
  },
  hero: {
    badge: 'The Retouching Atelier',
    title: 'Where Raw Vision Meets Flawless Finish',
    subtitle: 'High-Fashion Editorial, E-Commerce & Luxury Macro',
    description: 'Ikoniz Limited is a photo retouching studio delivering natural skin texture and non-destructive editing for global brands since 2018.',
    image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1200&q=80',
  },
  story: {
    badge: 'Our Heritage',
    title: 'Craftsmanship & Pixel Perfection',
    content: [
      'Ikoniz is a photo retouching studio of senior retouchers, colorists, and QA specialists.',
      'We preserve natural textures using non-destructive workflows tailored for luxury brands and photographers.',
      'From fashion editorials to commercial catalogs, every image is refined with care.',
    ],
    image: 'https://images.unsplash.com/photo-1542744094-3a31f272c490?auto=format&fit=crop&w=1000&q=80',
  },
  missionVision: {
    badge: 'Purpose & Ambition',
    missionTitle: 'Our Mission',
    missionDescription: 'To support photographers, creative directors, and brands with reliable non-destructive retouching, calibrated color grading, and 12–24 hour turnarounds.',
    missionImage: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1000&q=80',
    visionTitle: 'Our Vision',
    visionDescription: 'To be the most trusted post-production partner for natural retouching, jewelry polishing, and catalog delivery.',
    visionImage: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1000&q=80',
  },
  values: {
    badge: 'Guiding Principles',
    title: 'Engineered for Flawless Quality',
    subtitle: 'The core principles that guide our studio workflow.',
    items: [
      {
        id: 'val-1',
        title: 'Master Retouching Craftsmanship',
        description: 'No artificial smoothing. We preserve natural skin pores, highlights, and shadow detail.',
        icon: 'CheckCircle',
      },
      {
        id: 'val-2',
        title: '24/7 Global Velocity',
        description: 'Round-the-clock shifts deliver 12–24 hour turnarounds for editorial and catalog runs.',
        icon: 'Clock',
      },
      {
        id: 'val-3',
        title: 'Enterprise Data Security',
        description: 'Strict NDAs, encrypted file transfers, and full confidentiality for all client assets.',
        icon: 'ShieldCheck',
      },
      {
        id: 'val-4',
        title: 'Client-Centric Agility',
        description: 'Dedicated artist matching and revisions until your team is satisfied.',
        icon: 'Sparkles',
      },
    ],
  },
  stats: [
    { value: '1,500+', label: 'Projects Delivered', description: 'Across fashion, jewelry, and commercial catalogs' },
    { value: '24/7/365', label: 'Continuous Operations', description: 'Round-the-clock post-production shifts' },
    { value: '50+', label: 'Senior Retouchers & Colorists', description: 'Editorial retouchers, colorists, and QA inspectors' },
    { value: '99.8%', label: 'First-Pass Approval Rate', description: 'Hardware-calibrated EIZO QA inspection' },
  ],
  locations: {
    badge: 'Global Footprint',
    title: 'Two Continents, One Seamless Production Studio',
    subtitle: 'Combining client management in the USA with 24-hour production in Dhaka.',
    items: [
      {
        id: 'loc-1',
        details: 'Home to our round-the-clock shift artists, QA inspectors, and color specialists.',
      },
      {
        id: 'loc-2',
        details: 'Client success, enterprise billing, and Western hemisphere project management.',
      },
    ],
  },
  team: {
    badge: 'Lead Artists & Studio Leadership',
    title: 'Meet Our Lead Retouchers',
    subtitle: 'Specialists in beauty retouching, jewelry macro, ghost mannequin, and color grading.',
    members: [
      {
        id: 'tm-1',
        name: 'Arifur Rahman',
        designation: 'Head of Studio Operations',
        photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
        bio: 'Over 14 years managing commercial post-production pipelines and 24/7 studio shifts.',
        linkedin: 'https://linkedin.com',
      },
      {
        id: 'tm-2',
        name: 'Mahbub Hassan',
        designation: 'Senior Beauty & Editorial Retoucher',
        photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
        bio: 'Specialist in frequency separation, dodge & burn, and natural skin texture.',
        linkedin: 'https://linkedin.com',
      },
      {
        id: 'tm-3',
        name: 'Farhana Yasmin',
        designation: 'Quality Assurance Director',
        photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
        bio: 'Leads dual-stage 100% zoom QA inspection on calibrated EIZO displays.',
        linkedin: 'https://linkedin.com',
      },
      {
        id: 'tm-4',
        name: 'Tanvir Ahmed',
        designation: 'Lead Colorist & Macro Specialist',
        photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
        bio: 'Expert in focus-stacking, jewelry polishing, and accurate color matching.',
        linkedin: 'https://linkedin.com',
      },
    ],
  },
  cta: {
    title: 'Ready to Elevate Your Visual Standards?',
    description: 'Partner with Ikoniz Limited for photo retouching, jewelry editing, and fashion lookbooks.',
    btnText: 'Get a Quote',
    btnLink: '/contact-us',
  },
  sections: [
    { id: 'hero', name: 'Hero Header', enabled: true, order: 1 },
    { id: 'story', name: 'Our Story & Heritage', enabled: true, order: 2 },
    { id: 'missionVision', name: 'Mission & Vision', enabled: true, order: 3 },
    { id: 'values', name: 'Company Values', enabled: true, order: 4 },
    { id: 'stats', name: 'Key Statistics', enabled: true, order: 5 },
    { id: 'locations', name: 'Global Studios & Presence', enabled: true, order: 6 },
    { id: 'team', name: 'Our Team', enabled: true, order: 7 },
    { id: 'cta', name: 'Final Call to Action', enabled: true, order: 8 },
  ],
  updatedAt: new Date().toISOString(),
};

/**
 * Retrieves About Us settings from MongoDB with automatic seeding and fallback
 */
export async function getAboutSettings(): Promise<AboutSettings> {
  return getOrSetCache('about_settings', 3600, async () => {
    try {
      const db: Db = await connectDB();
      const col = db.collection<AboutSettings>('about');

      const existing = await col.findOne({ key: 'about_settings' });
      let currentSettings: AboutSettings;

      if (!existing) {
        // Auto-initialize default settings in database
        const initial = { ...DEFAULT_ABOUT_SETTINGS, updatedAt: new Date() };
        const insertResult = await col.insertOne(initial);
        currentSettings = { ...initial, _id: insertResult.insertedId.toString() };
      } else {
        currentSettings = {
          ...existing,
          _id: existing._id ? existing._id.toString() : undefined,
        };
      }

      const locationItems = Array.isArray(currentSettings.locations?.items)
        ? currentSettings.locations.items.map((item, index) => ({
            id: typeof item.id === 'string' ? item.id : `location-${index + 1}`,
            details: typeof item.details === 'string' ? item.details : '',
          }))
        : DEFAULT_ABOUT_SETTINGS.locations.items;

      return {
        ...DEFAULT_ABOUT_SETTINGS,
        ...currentSettings,
        seo: { ...DEFAULT_ABOUT_SETTINGS.seo, ...(currentSettings.seo || {}) },
        hero: { ...DEFAULT_ABOUT_SETTINGS.hero, ...(currentSettings.hero || {}) },
        story: { ...DEFAULT_ABOUT_SETTINGS.story, ...(currentSettings.story || {}) },
        missionVision: { ...DEFAULT_ABOUT_SETTINGS.missionVision, ...(currentSettings.missionVision || {}) },
        values: { ...DEFAULT_ABOUT_SETTINGS.values, ...(currentSettings.values || {}) },
        stats: Array.isArray(currentSettings.stats) ? currentSettings.stats : DEFAULT_ABOUT_SETTINGS.stats,
        locations: {
          ...DEFAULT_ABOUT_SETTINGS.locations,
          ...(currentSettings.locations || {}),
          items: locationItems,
        },
        team: { ...DEFAULT_ABOUT_SETTINGS.team, ...(currentSettings.team || {}) },
        cta: { ...DEFAULT_ABOUT_SETTINGS.cta, ...(currentSettings.cta || {}) },
        sections: Array.isArray(currentSettings.sections) ? currentSettings.sections : DEFAULT_ABOUT_SETTINGS.sections,
        _id: currentSettings._id,
      };
    } catch (err) {
      console.warn('[About CMS] MongoDB query failed, using default settings fallback:', err);
      throw err;
    }
  }, DEFAULT_ABOUT_SETTINGS);
}
