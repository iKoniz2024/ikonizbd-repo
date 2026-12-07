import { getContactCollection, ContactSettingsDoc } from './db/mongodb';
import { getOrSetCache } from './cache';

export interface SocialLinkItem {
  id: string;
  platform: string;
  url: string;
  icon?: string;
  isActive: boolean;
  order: number;
}

export interface ContactChannel {
  id: string;
  type: 'email' | 'phone' | 'whatsapp';
  label: string;
  value: string;
  isPrimary?: boolean;
  isActive: boolean;
  order: number;
}

export interface OfficeLocation {
  id: string;
  title: string;
  address: string;
  businessHours?: string;
  phone?: string;
  email?: string;
  isActive: boolean;
  order: number;
}

export interface ContactSettings {
  companyName: string;
  tagline: string;
  shortDescription: string;
  pageTitle: string;
  pageBadge: string;
  pageDescription: string;
  primaryEmail: string;
  primaryPhone: string;
  primaryWhatsapp: string;
  businessHours: string;
  companyLogo?: string;
  favicon: string;
  address: string;
  city: string;
  country: string;
  mapLink: string;
  mapEmbedUrl?: string;
  channels: ContactChannel[];
  offices: OfficeLocation[];
  socialLinks: SocialLinkItem[];
  updatedAt?: string;
}

export const DEFAULT_CONTACT_SETTINGS: ContactSettings = {
  companyName: 'Ikoniz Limited',
  tagline: 'High-End Retouching Studio',
  shortDescription: 'High-end photo retouching and post-production for global brands.',
  pageTitle: 'Contact Ikoniz Limited',
  pageBadge: 'Get In Touch',
  pageDescription:
    'Have a question about retouching services or want to start a project? Our team responds within 2 hours.',
  primaryEmail: 'info@ikoniz.com',
  primaryPhone: '+880 1720-547987',
  primaryWhatsapp: '+880 1720-547987',
  businessHours: '24/7 Global Production Shifts (Mon - Sun)',
  companyLogo: '',
  favicon: '/favicon.svg',
  address: '1/1 Ka, East Razabazar, Farmgate, Dhaka-1215, Bangladesh',
  city: 'Dhaka',
  country: 'Bangladesh',
  mapLink: '',
  mapEmbedUrl:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3651.8872458428526!2d90.38883637599026!3d23.751399988734208!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3755b8bd55555555%3A0x7d6a5c1e9a3b2c1d!2sFarmgate%2C%20Dhaka!5e0!3m2!1sen!2sbd!4v1700000000000!5m2!1sen!2sbd',
  channels: [
    {
      id: 'channel_1',
      type: 'email',
      label: 'General Quotes & Project Inquiries',
      value: 'info@ikoniz.com',
      isPrimary: true,
      isActive: true,
      order: 1,
    },
    {
      id: 'channel_2',
      type: 'phone',
      label: 'Direct Studio Hotline & Desk',
      value: '+880 1720-547987',
      isPrimary: true,
      isActive: true,
      order: 2,
    },
    {
      id: 'channel_3',
      type: 'whatsapp',
      label: '24/7 WhatsApp Production Desk',
      value: '+880 1720-547987',
      isPrimary: false,
      isActive: true,
      order: 3,
    },
    {
      id: 'channel_4',
      type: 'email',
      label: 'Enterprise Accounts & Custom SLA',
      value: 'enterprise@ikoniz.com',
      isPrimary: false,
      isActive: true,
      order: 4,
    },
  ],
  offices: [
    {
      id: 'office_1',
      title: 'Dhaka Headquarters & Development Hub',
      address: '1/1 Ka, East Razabazar, Farmgate, Dhaka-1215, Bangladesh',
      businessHours: '24 Hours / 7 Days (Triple Shift Production Floor)',
      phone: '+880 1720-547987',
      email: 'dhaka@ikoniz.com',
      isActive: true,
      order: 1,
    },
    {
      id: 'office_2',
      title: 'USA Corporate & Sales Presence',
      address: '30 N Gould St, STE N, Sheridan, WY 82801, USA',
      businessHours: 'Mon - Fri: 9:00 AM - 6:00 PM (Mountain Standard Time)',
      phone: '+1 (307) 201-9000',
      email: 'usa@ikoniz.com',
      isActive: true,
      order: 2,
    },
  ],
  socialLinks: [
    {
      id: 'soc_1',
      platform: 'LinkedIn',
      url: 'https://linkedin.com/company/ikoniz-limited',
      icon: 'Linkedin',
      isActive: true,
      order: 1,
    },
    {
      id: 'soc_2',
      platform: 'Facebook',
      url: 'https://facebook.com/ikonizlimited',
      icon: 'Facebook',
      isActive: true,
      order: 2,
    },
    {
      id: 'soc_3',
      platform: 'Instagram',
      url: 'https://instagram.com/ikonizlimited',
      icon: 'Instagram',
      isActive: true,
      order: 3,
    },
    {
      id: 'soc_4',
      platform: 'Twitter / X',
      url: 'https://twitter.com/ikonizlimited',
      icon: 'Twitter',
      isActive: true,
      order: 4,
    },
    {
      id: 'soc_5',
      platform: 'WhatsApp',
      url: 'https://wa.me/8801720547987',
      icon: 'WhatsApp',
      isActive: true,
      order: 5,
    },
  ],
};

export function isValidUrl(urlString: string): boolean {
  if (!urlString || typeof urlString !== 'string') return false;
  try {
    const url = new URL(urlString.trim());
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidEmail(email: string): boolean {
  if (!email || typeof email !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/**
 * Fetch contact & social settings from MongoDB, auto-seeding if empty.
 */
export async function getContactSettings(): Promise<ContactSettings> {
  return getOrSetCache('contact_settings', 3600, async () => {
    try {
      const col = await getContactCollection();
      const doc = await col.findOne({ key: 'contact_settings' });

      if (!doc) {
        console.log('[Contact CMS] Auto-seeding initial contact settings...');
        const now = new Date();
        const initialDoc: ContactSettingsDoc = {
          key: 'contact_settings',
          companyName: DEFAULT_CONTACT_SETTINGS.companyName,
          tagline: DEFAULT_CONTACT_SETTINGS.tagline,
          shortDescription: DEFAULT_CONTACT_SETTINGS.shortDescription,
          pageTitle: DEFAULT_CONTACT_SETTINGS.pageTitle,
          pageBadge: DEFAULT_CONTACT_SETTINGS.pageBadge,
          pageDescription: DEFAULT_CONTACT_SETTINGS.pageDescription,
          primaryEmail: DEFAULT_CONTACT_SETTINGS.primaryEmail,
          primaryPhone: DEFAULT_CONTACT_SETTINGS.primaryPhone,
          primaryWhatsapp: DEFAULT_CONTACT_SETTINGS.primaryWhatsapp,
          businessHours: DEFAULT_CONTACT_SETTINGS.businessHours,
          companyLogo: DEFAULT_CONTACT_SETTINGS.companyLogo,
          favicon: DEFAULT_CONTACT_SETTINGS.favicon,
          address: DEFAULT_CONTACT_SETTINGS.address,
          city: DEFAULT_CONTACT_SETTINGS.city,
          country: DEFAULT_CONTACT_SETTINGS.country,
          mapLink: DEFAULT_CONTACT_SETTINGS.mapLink,
          mapEmbedUrl: DEFAULT_CONTACT_SETTINGS.mapEmbedUrl,
          channels: DEFAULT_CONTACT_SETTINGS.channels,
          offices: DEFAULT_CONTACT_SETTINGS.offices,
          socialLinks: DEFAULT_CONTACT_SETTINGS.socialLinks,
          updatedAt: now,
        };

        await col.insertOne(initialDoc);
        return DEFAULT_CONTACT_SETTINGS;
      }

      return {
        companyName: doc.companyName ?? DEFAULT_CONTACT_SETTINGS.companyName,
        tagline: doc.tagline ?? DEFAULT_CONTACT_SETTINGS.tagline,
        shortDescription: doc.shortDescription ?? DEFAULT_CONTACT_SETTINGS.shortDescription,
        pageTitle: doc.pageTitle ?? DEFAULT_CONTACT_SETTINGS.pageTitle,
        pageBadge: doc.pageBadge ?? DEFAULT_CONTACT_SETTINGS.pageBadge,
        pageDescription: doc.pageDescription ?? DEFAULT_CONTACT_SETTINGS.pageDescription,
        primaryEmail: doc.primaryEmail ?? DEFAULT_CONTACT_SETTINGS.primaryEmail,
        primaryPhone: doc.primaryPhone ?? DEFAULT_CONTACT_SETTINGS.primaryPhone,
        primaryWhatsapp:
          doc.primaryWhatsapp ??
          doc.channels?.find((channel) => channel.type === 'whatsapp')?.value ??
          DEFAULT_CONTACT_SETTINGS.primaryWhatsapp,
        businessHours: doc.businessHours ?? DEFAULT_CONTACT_SETTINGS.businessHours,
        companyLogo: doc.companyLogo || '',
        favicon: doc.favicon ?? DEFAULT_CONTACT_SETTINGS.favicon,
        address: doc.address ?? doc.offices?.find((office) => office.isActive)?.address ?? '',
        city: doc.city ?? '',
        country: doc.country ?? '',
        mapLink: doc.mapLink || '',
        mapEmbedUrl: doc.mapEmbedUrl || '',
        channels: Array.isArray(doc.channels) ? doc.channels : DEFAULT_CONTACT_SETTINGS.channels,
        offices: Array.isArray(doc.offices) ? doc.offices : DEFAULT_CONTACT_SETTINGS.offices,
        socialLinks: Array.isArray(doc.socialLinks) ? doc.socialLinks : DEFAULT_CONTACT_SETTINGS.socialLinks,
        updatedAt: doc.updatedAt?.toISOString?.() || new Date().toISOString(),
      };
    } catch (err) {
      console.warn('[Contact CMS] MongoDB query failed, using static fallback:', err);
      throw err;
    }
  }, DEFAULT_CONTACT_SETTINGS);
}
