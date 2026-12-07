import { Filter } from 'mongodb';
import { getTestimonialsCollection, TestimonialDoc } from './db/mongodb';
import { getOrSetCache } from './cache';

export interface SerializedTestimonial {
  _id: string;
  clientName: string;
  designation: string;
  companyName: string;
  avatar: string;
  companyLogo?: string;
  quote: string;
  rating: number;
  isFeatured: boolean;
  isActive: boolean;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export const DEFAULT_TESTIMONIALS: Omit<TestimonialDoc, '_id' | 'createdAt' | 'updatedAt'>[] = [
  {
    clientName: 'Elena Rostova',
    designation: 'Senior Art Director',
    companyName: 'Vogue & Harper Luxury, Paris',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    companyLogo: '',
    quote: 'Ikoniz retouched our entire seasonal cover editorial. Their frequency separation and dodge-and-burn preserved every micro skin pore naturally without any plastic blurring. Outstanding quality.',
    rating: 5,
    isFeatured: true,
    isActive: true,
    order: 1,
  },
  {
    clientName: 'Marcus Vance',
    designation: 'Head of Brand Imagery',
    companyName: 'Vance Haute Horlogerie, Geneva',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    companyLogo: '',
    quote: 'Their jewelry macro retouching is unmatched. Diamonds sparkle with specular fire, metal grain reflections are flawless, and dust particles were completely eliminated across 400 catalog shots.',
    rating: 5,
    isFeatured: true,
    isActive: true,
    order: 2,
  },
  {
    clientName: 'Chloe Zhang',
    designation: 'E-Commerce Studio Lead',
    companyName: 'Silk & Linen Apparel, London',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80',
    companyLogo: '',
    quote: 'Our garment catalog conversion jumped 35% after adopting their ghost mannequin composite workflows. Perfect 3D inner neckline symmetry and wrinkle smoothing on every single item.',
    rating: 5,
    isFeatured: true,
    isActive: true,
    order: 3,
  },
  {
    clientName: 'David Miller',
    designation: 'Commercial Photographer',
    companyName: 'Miller Studio, New York',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    companyLogo: '',
    quote: 'As a commercial fashion photographer, finding a retouching partner who respects color grading and lighting subtleties is rare. Ikoniz delivers calibrated color proofs on time, every time.',
    rating: 5,
    isFeatured: true,
    isActive: true,
    order: 4,
  },
  {
    clientName: 'Sarah Jenkins',
    designation: 'Creative Operations Director',
    companyName: 'Lumina Model Agency, Milan',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
    companyLogo: '',
    quote: 'Strict adherence to 24-hour turnaround windows and responsive communication. When we have 1,000 fashion week photos to publish overnight, Ikoniz is our most reliable production lifeline.',
    rating: 5,
    isFeatured: false,
    isActive: true,
    order: 5,
  },
  {
    clientName: 'Julien Moreau',
    designation: 'Editor in Chief',
    companyName: 'Atelier Mode Magazine, Paris',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
    companyLogo: '',
    quote: 'From calibrated color proofs to high-fashion print masters, partnering with Ikoniz has elevated our editorial standards across every published issue.',
    rating: 5,
    isFeatured: false,
    isActive: true,
    order: 6,
  },
];

function getDefaultSerializedTestimonials(onlyFeatured?: boolean): SerializedTestimonial[] {
  const epochIso = new Date(0).toISOString();
  return DEFAULT_TESTIMONIALS
    .filter((item) => {
      if (!item.isActive) return false;
      if (onlyFeatured && !item.isFeatured) return false;
      return true;
    })
    .map((item, idx) => ({
      ...item,
      _id: `default-testimonial-${idx + 1}`,
      createdAt: epochIso,
      updatedAt: epochIso,
    }));
}

/**
 * Fetches all active testimonials from MongoDB
 */
export async function getPublicTestimonials(onlyFeatured?: boolean): Promise<SerializedTestimonial[]> {
  const cacheKey = onlyFeatured ? 'public_testimonials_featured' : 'public_testimonials_all';
  const fallback = getDefaultSerializedTestimonials(onlyFeatured);
  return getOrSetCache(cacheKey, 3600, async () => {
    try {
      const col = await getTestimonialsCollection();
      const filter: Filter<TestimonialDoc> = { isActive: true };
      if (onlyFeatured) {
        filter.isFeatured = true;
      }

      const docs = await col.find(filter).sort({ order: 1, createdAt: -1 }).toArray();

      if (docs.length > 0) {
        return docs.map((doc: TestimonialDoc) => ({
          _id: doc._id ? doc._id.toString() : String(Math.random()),
          clientName: doc.clientName,
          designation: doc.designation,
          companyName: doc.companyName,
          avatar: doc.avatar,
          companyLogo: doc.companyLogo || '',
          quote: doc.quote,
          rating: doc.rating,
          isFeatured: doc.isFeatured,
          isActive: doc.isActive,
          order: doc.order,
          createdAt: doc.createdAt?.toISOString(),
          updatedAt: doc.updatedAt?.toISOString(),
        }));
      }

      return [];
    } catch (err) {
      console.warn('[Testimonials CMS] MongoDB query failed; falling back to default testimonials:', err);
      throw err;
    }
  }, fallback);
}
