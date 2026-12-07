import { Filter } from 'mongodb';
import { getBrandsCollection, ClientBrandDoc } from './db/mongodb';
import { getOrSetCache } from './cache';

export interface SerializedClientBrand {
  _id: string;
  name: string;
  logoUrl?: string;
  websiteUrl?: string;
  description?: string;
  category?: string;
  isFeatured: boolean;
  isActive: boolean;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export const DEFAULT_CLIENT_BRANDS: Omit<ClientBrandDoc, '_id' | 'createdAt' | 'updatedAt'>[] = [
  {
    name: 'Nordic Apparel',
    logoUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80',
    websiteUrl: 'https://example.com/nordic-apparel',
    description: 'Scandinavian minimal fashion house & modern headless web storefront.',
    category: 'Fashion & Retail',
    isFeatured: true,
    isActive: true,
    order: 1,
  },
  {
    name: 'Vance Luxury Studio',
    logoUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=600&q=80',
    websiteUrl: 'https://example.com/vance-studio',
    description: 'Commercial digital branding & multi-platform interactive design systems.',
    category: 'Studios & Agencies',
    isFeatured: true,
    isActive: true,
    order: 2,
  },
  {
    name: 'Silk & Linen Goods',
    logoUrl: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=600&q=80',
    websiteUrl: 'https://example.com/silk-linen',
    description: 'Sustainable e-commerce brand powered by bespoke Next.js architecture.',
    category: 'E-Commerce',
    isFeatured: true,
    isActive: true,
    order: 3,
  },
  {
    name: 'Timepiece Journal',
    logoUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
    websiteUrl: 'https://example.com/timepiece',
    description: 'Luxury horology digital portal & 3D WebGL interactive timepieces.',
    category: 'Luxury & Tech',
    isFeatured: true,
    isActive: true,
    order: 4,
  },
  {
    name: 'Metropolitan Fashion',
    logoUrl: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=600&q=80',
    websiteUrl: 'https://example.com/metropolitan',
    description: 'Global omnichannel retailer with high-performance digital apps.',
    category: 'E-Commerce',
    isFeatured: true,
    isActive: true,
    order: 5,
  },
  {
    name: 'Aura Fine Jewelry',
    logoUrl: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=600&q=80',
    websiteUrl: 'https://example.com/aura-jewelry',
    description: 'Photorealistic 3D CGI product renders and interactive 360 viewers.',
    category: '3D CGI & Media',
    isFeatured: false,
    isActive: true,
    order: 6,
  },
  {
    name: 'Moda Bella Milan',
    logoUrl: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=600&q=80',
    websiteUrl: 'https://example.com/modabella',
    description: 'Digital editorial campaigns, interactive lookbooks, and mobile apps.',
    category: 'Fashion & Retail',
    isFeatured: false,
    isActive: true,
    order: 7,
  },
  {
    name: 'Apex Digital Lab',
    logoUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
    websiteUrl: 'https://example.com/apex-digital',
    description: 'Interactive 3D product visualizer & high-conversion mobile app storefront.',
    category: 'E-Commerce & Tech',
    isFeatured: false,
    isActive: true,
    order: 8,
  },
];

/**
 * Validate URL format
 */
export function isValidUrl(urlString: string): boolean {
  if (!urlString || typeof urlString !== 'string') return false;
  try {
    const url = new URL(urlString.trim());
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Fetch all active client brands for public display.
 */
function getDefaultSerializedBrands(options: {
  category?: string;
  featuredOnly?: boolean;
} = {}): SerializedClientBrand[] {
  const epochIso = new Date(0).toISOString();
  return DEFAULT_CLIENT_BRANDS
    .filter((brand) => {
      if (!brand.isActive) return false;
      if (options.category && options.category !== 'all' && brand.category !== options.category) return false;
      if (options.featuredOnly && !brand.isFeatured) return false;
      return true;
    })
    .map((brand, idx) => ({
      ...brand,
      _id: `default-brand-${idx + 1}`,
      createdAt: epochIso,
      updatedAt: epochIso,
    }));
}

export async function getPublicBrands(options: {
  category?: string;
  featuredOnly?: boolean;
} = {}): Promise<SerializedClientBrand[]> {
  const cacheKey = `public_brands_${options.category || 'all'}_${Boolean(options.featuredOnly)}`;
  const fallback = getDefaultSerializedBrands(options);

  return getOrSetCache(cacheKey, 3600, async () => {
    try {
      const collection = await getBrandsCollection();
      const query: Filter<ClientBrandDoc> = { isActive: true };

      if (options.category && options.category !== 'all') {
        query.category = options.category;
      }

      if (options.featuredOnly) {
        query.isFeatured = true;
      }

      const docs = await collection.find(query).sort({ order: 1, createdAt: -1 }).toArray();

      return docs.map((doc) => ({
        _id: doc._id?.toString() || '',
        name: doc.name,
        logoUrl: doc.logoUrl || '',
        websiteUrl: doc.websiteUrl || '',
        description: doc.description || '',
        category: doc.category || 'General',
        isFeatured: Boolean(doc.isFeatured),
        isActive: Boolean(doc.isActive),
        order: doc.order ?? 0,
        createdAt: doc.createdAt?.toISOString?.() || new Date().toISOString(),
        updatedAt: doc.updatedAt?.toISOString?.() || new Date().toISOString(),
      }));
    } catch (err) {
      console.warn('[Brands] MongoDB query failed; falling back to default brands:', err);
      throw err;
    }
  }, fallback);
}
