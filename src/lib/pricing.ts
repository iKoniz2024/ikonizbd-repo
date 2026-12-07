import { Filter } from 'mongodb';
import { getPricingCollection, PricingPackageDoc } from './db/mongodb';
import { getOrSetCache } from './cache';

export interface SerializedPricingPackage {
  _id: string;
  name: string;
  slug: string;
  description: string;
  pricePrefix?: string;
  price: string;
  billingType: string;
  customPriceLabel?: string;
  features: string[];
  isPopular: boolean;
  isFeatured: boolean;
  isActive: boolean;
  order: number;
  ctaText: string;
  ctaLink: string;
  serviceId?: string;
  serviceSlug?: string;
  serviceTitle?: string;
  createdAt?: string;
  updatedAt?: string;
}

export const DEFAULT_PRICING_PACKAGES: Omit<PricingPackageDoc, '_id' | 'createdAt' | 'updatedAt'>[] = [
  {
    name: 'Simple Retouch & Cutout',
    slug: 'simple-retouch-cutout',
    description: 'Clean vector clipping paths, pure white/transparent backgrounds, natural drop shadows, and basic blemish cleaning.',
    pricePrefix: 'Starting at',
    price: '$0.25',
    billingType: 'per photo',
    customPriceLabel: 'From $0.25 / photo',
    features: [
      'Hand-Drawn Vector Clipping Paths',
      'Pure White / Transparent PNG Alpha Output',
      'Natural & Drop Shadow Compositing',
      'Dust, Scratch & Basic Blemish Eradication',
      '12-24h Dedicated Production Turnaround',
      'sRGB & CMYK Calibrated Color Profiles',
    ],
    isPopular: false,
    isFeatured: true,
    isActive: true,
    order: 1,
    ctaText: 'Get a Quote',
    ctaLink: 'quote-modal',
    serviceSlug: 'simple-retouch',
    serviceTitle: 'Simple Retouch',
  },
  {
    name: 'Pro Level Beauty & Skin',
    slug: 'pro-level-beauty',
    description: 'High-end micro skin texture preservation, non-destructive frequency separation, and editorial color calibration.',
    pricePrefix: 'Starting at',
    price: '$0.99',
    billingType: 'per photo',
    customPriceLabel: 'From $0.99 / photo',
    features: [
      'Authentic Skin Micro-Pore Texture Retention',
      'Non-Destructive Frequency Separation Layers',
      'Subtle Dodge & Burn Facial Sculpting',
      'Flyaway Hair & Stray Fiber Eradication',
      'Specular Eye Sparkle & Teeth Brightening',
      'Layered PSD & Master TIFF Output Included',
      'Unlimited Quality Revisions Included',
    ],
    isPopular: true,
    isFeatured: true,
    isActive: true,
    order: 2,
    ctaText: 'Get a Quote',
    ctaLink: 'quote-modal',
    serviceSlug: 'pro-level',
    serviceTitle: 'Pro Level Retouching',
  },
  {
    name: 'Ghost Mannequin & Apparel',
    slug: 'fashion-ghost-mannequin',
    description: 'Invisible 3D neckline compositing, structural garment symmetry, and luxury model grading.',
    pricePrefix: 'Starting at',
    price: '$1.49',
    billingType: 'per photo',
    customPriceLabel: 'From $1.49 / photo',
    features: [
      'Invisible 3D Inner Neckline Compositing',
      'Fabric Wrinkle & Crease Softening',
      'Symmetry & Hemline Proportion Balancing',
      'True Pantone Garment Color Matching',
      'Specular Zipper, Button & Trim Polishing',
      'Ready for Amazon, Shopify & Luxury Lookbooks',
    ],
    isPopular: false,
    isFeatured: true,
    isActive: true,
    order: 3,
    ctaText: 'Get a Quote',
    ctaLink: 'quote-modal',
    serviceSlug: 'ghost-mannequin-apparel',
    serviceTitle: 'Ghost Mannequin & Apparel',
  },
  {
    name: 'Haute Jewelry & Macro Luxury',
    slug: 'jewelry-luxury-macro',
    description: 'Specular precious metal polishing, diamond gemstone fire refraction, focus stacking, and dust eradication.',
    pricePrefix: 'Starting at',
    price: '$2.99',
    billingType: 'per photo',
    customPriceLabel: 'From $2.99 / photo',
    features: [
      'Focus Stack Image Blending & Macro Depth',
      'Diamond & Gemstone Facet Fire Enhancement',
      'Gold, Rose Gold & Platinum Specular Clean',
      'Microscopic Dust & Setting Flaw Removal',
      'Color-Calibrated EIZO Display Inspection',
      'Ultra High-Resolution Master Export Files',
      'Dedicated Senior Jewelry Retoucher Assigned',
    ],
    isPopular: false,
    isFeatured: true,
    isActive: true,
    order: 4,
    ctaText: 'Get a Quote',
    ctaLink: 'quote-modal',
    serviceSlug: 'jewelry-luxury-macro',
    serviceTitle: 'Jewelry & Luxury Macro',
  },
];

function getDefaultSerializedPricingPackages(serviceSlug?: string): SerializedPricingPackage[] {
  const epochIso = new Date(0).toISOString();
  return DEFAULT_PRICING_PACKAGES
    .filter((pkg) => {
      if (!pkg.isActive) return false;
      if (!serviceSlug || serviceSlug === 'all') return true;
      return pkg.serviceSlug === serviceSlug || pkg.serviceSlug === 'all' || !pkg.serviceSlug;
    })
    .map((pkg) => ({
      ...pkg,
      _id: pkg.slug,
      createdAt: epochIso,
      updatedAt: epochIso,
    }));
}

/**
 * Fetches all active pricing packages from MongoDB.
 */
export async function getPublicPricingPackages(serviceSlug?: string): Promise<SerializedPricingPackage[]> {
  const cacheKey = serviceSlug ? `public_pricing_packages_${serviceSlug}` : 'public_pricing_packages';
  const fallback = getDefaultSerializedPricingPackages(serviceSlug);
  return getOrSetCache(cacheKey, 3600, async () => {
    try {
      const col = await getPricingCollection();
      const filter: Filter<PricingPackageDoc> = { isActive: true };

      if (serviceSlug && serviceSlug !== 'all') {
        filter.$or = [
          { serviceSlug },
          { serviceSlug: 'all' },
          { serviceSlug: { $exists: false } },
          { serviceSlug: '' },
        ];
      }

      const docs = await col.find(filter).sort({ order: 1, createdAt: 1 }).toArray();

      if (docs.length > 0) {
        return docs.map((doc: PricingPackageDoc) => ({
          _id: doc._id ? doc._id.toString() : doc.slug,
          name: doc.name,
          slug: doc.slug,
          description: doc.description,
          pricePrefix: doc.pricePrefix || '',
          price: doc.price,
          billingType: doc.billingType,
          customPriceLabel: doc.customPriceLabel || `${doc.pricePrefix ? doc.pricePrefix + ' ' : ''}${doc.price} / ${doc.billingType}`,
          features: doc.features || [],
          isPopular: !!doc.isPopular,
          isFeatured: !!doc.isFeatured,
          isActive: doc.isActive !== false,
          order: doc.order || 1,
          ctaText: doc.ctaText || 'Get a Quote',
          ctaLink: doc.ctaLink || 'quote-modal',
          serviceId: doc.serviceId || '',
          serviceSlug: doc.serviceSlug || 'all',
          serviceTitle: doc.serviceTitle || 'All Services',
          createdAt: doc.createdAt?.toISOString(),
          updatedAt: doc.updatedAt?.toISOString(),
        }));
      }

      return [];
    } catch (err) {
      console.warn('[Pricing CMS] MongoDB query failed; falling back to default pricing packages:', err);
      throw err;
    }
  }, fallback);
}
