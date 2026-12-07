import { connectDB, getGridFSBucket, getProjectsCollection, getServicesCollection, ProjectDoc, ServiceDoc } from './db/mongodb';
import { getOrSetCache } from './cache';
import type { PageGalleryImage } from './page-galleries';

export interface SerializedService extends Omit<ServiceDoc, '_id' | 'createdAt' | 'updatedAt'> {
  _id: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SerializedProject extends Omit<ProjectDoc, '_id' | 'createdAt' | 'updatedAt'> {
  _id: string;
  createdAt?: string;
  updatedAt?: string;
}

function serializeService(doc: ServiceDoc): SerializedService {
  return {
    _id: doc._id?.toString() || '',
    title: doc.title,
    slug: doc.slug,
    category: doc.category,
    shortDesc: doc.shortDesc,
    fullDesc: doc.fullDesc,
    startingPrice: doc.startingPrice,
    turnaround: doc.turnaround,
    features: Array.isArray(doc.features) ? doc.features : [],
    beforeImage: doc.beforeImage || '',
    afterImage: doc.afterImage || '',
    gallery: Array.isArray(doc.gallery) ? doc.gallery : [],
    iconName: doc.iconName,
    popular: Boolean(doc.popular),
    isActive: Boolean(doc.isActive),
    order: doc.order ?? 0,
    createdAt: doc.createdAt?.toISOString?.(),
    updatedAt: doc.updatedAt?.toISOString?.(),
  };
}

function serializeProject(doc: ProjectDoc): SerializedProject {
  return {
    _id: doc._id?.toString() || '',
    title: doc.title,
    slug: doc.slug,
    category: doc.category,
    clientType: doc.clientType,
    turnaroundTime: doc.turnaroundTime,
    beforeImage: doc.beforeImage || '',
    afterImage: doc.afterImage || '',
    description: doc.description,
    metrics: doc.metrics,
    gallery: Array.isArray(doc.gallery) ? doc.gallery : [],
    tags: Array.isArray(doc.tags) ? doc.tags : [],
    isFeatured: Boolean(doc.isFeatured),
    isActive: Boolean(doc.isActive),
    order: doc.order ?? 0,
    createdAt: doc.createdAt?.toISOString?.(),
    updatedAt: doc.updatedAt?.toISOString?.(),
  };
}

export async function getPublicServices(): Promise<SerializedService[]> {
  return getOrSetCache('public_services', 3600, async () => {
    try {
      const db = await connectDB();
      const inactiveCategories = await db.collection('cms_categories')
        .find({ type: 'service', isActive: false }, { projection: { name: 1 } })
        .toArray();
      const inactiveNames = inactiveCategories
        .map((category) => typeof category.name === 'string' ? category.name.trim().toLowerCase() : '')
        .filter(Boolean);
      const collection = await getServicesCollection();
      const docs = await collection.find({
        isActive: true,
        ...(inactiveNames.length > 0
          ? {
              $expr: {
                $not: [{
                  $in: [
                    { $toLower: { $trim: { input: '$category' } } },
                    inactiveNames,
                  ],
                }],
              },
            }
          : {}),
      }).sort({ order: 1, createdAt: -1 }).toArray();
      return docs.map(serializeService);
    } catch (error) {
      console.error('[Services CMS] Failed to load public services:', error);
      throw error;
    }
  }, []);
}

export async function getPublicProjects(): Promise<SerializedProject[]> {
  return getOrSetCache('public_projects', 3600, async () => {
    try {
      const db = await connectDB();
      const inactiveCategories = await db.collection('cms_categories')
        .find({ type: 'portfolio', isActive: false }, { projection: { name: 1 } })
        .toArray();
      const inactiveNames = inactiveCategories
        .map((category) => typeof category.name === 'string' ? category.name.trim().toLowerCase() : '')
        .filter(Boolean);
      const collection = await getProjectsCollection();
      const docs = await collection.find({
        isActive: true,
        ...(inactiveNames.length > 0
          ? {
              $expr: {
                $not: [{
                  $in: [
                    { $toLower: { $trim: { input: '$category' } } },
                    inactiveNames,
                  ],
                }],
              },
            }
          : {}),
      }).sort({ order: 1, createdAt: -1 }).toArray();
      return docs.map(serializeProject);
    } catch (error) {
      console.error('[Projects CMS] Failed to load public projects:', error);
      throw error;
    }
  }, []);
}

export async function getPublicPageGallery(pageKey: string): Promise<PageGalleryImage[]> {
  return getOrSetCache(`page_gallery_${pageKey}`, 3600, async () => {
    try {
      const db = await connectDB();
      const record = await db.collection('page_galleries').findOne({ pageKey });
      const filenames = Array.isArray(record?.imageFilenames)
        ? record.imageFilenames.filter((f): f is string => typeof f === 'string')
        : [];
      if (filenames.length === 0) return [];

      const bucket = await getGridFSBucket();
      const files = await bucket.find({ filename: { $in: filenames } }).toArray();
      const byName = new Map(files.map((f) => [f.filename, f] as const));

      return filenames
        .map((filename) => byName.get(filename))
        .filter((file): file is NonNullable<typeof file> => Boolean(file))
        .map((file) => {
          const metadata = (file.metadata as Record<string, unknown>) || {};
          return {
            filename: file.filename,
            url: `/api/media/${file.filename}`,
            title:
              (metadata.title as string) ||
              ((metadata.originalName as string)?.replace(/\.[^/.]+$/, '').trim() || file.filename),
            contentType: (metadata.contentType as string) || 'image/jpeg',
            width: metadata.width as number | undefined,
            height: metadata.height as number | undefined,
          };
        });
    } catch (error) {
      console.error(`[PageGallery CMS] Failed to load gallery for "${pageKey}":`, error);
      throw error;
    }
  }, []);
}