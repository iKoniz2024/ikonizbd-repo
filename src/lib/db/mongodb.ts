import { MongoClient, Db, Collection, ObjectId, ServerApiVersion, GridFSBucket } from 'mongodb';
import { Readable } from 'stream';

export interface UserDoc {
  _id?: ObjectId;
  name?: string;
  email: string;
  password?: string;
  role: 'admin' | 'user';
  createdAt: Date;
  updatedAt: Date;
}

export interface InquiryNoteDoc {
  id: string;
  text: string;
  author: string;
  createdAt: Date;
}

export interface InquiryDoc {
  _id?: ObjectId;
  fullName: string;
  email: string;
  phone?: string;
  company?: string;
  service: string;
  type?: 'quote' | 'free_trial' | 'contact' | 'general';
  imageCount?: string | number;
  imageCountRange?: string;
  imageCountEstimated?: number;
  turnaroundTime?: string;
  instructions?: string;
  attachments?: string[];
  referenceLinks?: string[];
  status: 'new' | 'in_progress' | 'completed' | 'rejected' | 'cancelled';
  assignedTo?: string;
  internalNotes?: InquiryNoteDoc[];
  source?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ServiceDoc {
  _id?: ObjectId;
  title: string;
  slug: string;
  category: string;
  shortDesc: string;
  fullDesc: string;
  startingPrice: string;
  turnaround?: string;
  features: string[];
  beforeImage: string;
  afterImage: string;
  gallery?: string[];
  iconName?: string;
  popular?: boolean;
  isActive: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProjectDoc {
  _id?: ObjectId;
  title: string;
  slug: string;
  category: string;
  clientType: string;
  turnaroundTime?: string;
  beforeImage: string;
  afterImage: string;
  description: string;
  metrics?: string;
  gallery?: string[];
  tags?: string[];
  isFeatured?: boolean;
  isActive: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface TestimonialDoc {
  _id?: ObjectId;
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
  createdAt: Date;
  updatedAt: Date;
}

export interface PricingPackageDoc {
  _id?: ObjectId;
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
  createdAt: Date;
  updatedAt: Date;
}

export interface ClientBrandDoc {
  _id?: ObjectId;
  name: string;
  logoUrl?: string;
  websiteUrl?: string;
  description?: string;
  category?: string;
  isFeatured: boolean;
  isActive: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ContactSettingsDoc {
  _id?: ObjectId;
  key: 'contact_settings';
  companyName?: string;
  tagline?: string;
  shortDescription?: string;
  pageTitle: string;
  pageBadge: string;
  pageDescription: string;
  primaryEmail: string;
  primaryPhone: string;
  primaryWhatsapp?: string;
  businessHours: string;
  companyLogo?: string;
  favicon?: string;
  address?: string;
  city?: string;
  country?: string;
  mapLink?: string;
  mapEmbedUrl?: string;
  channels: {
    id: string;
    type: 'email' | 'phone' | 'whatsapp';
    label: string;
    value: string;
    isPrimary?: boolean;
    isActive: boolean;
    order: number;
  }[];
  offices: {
    id: string;
    title: string;
    address: string;
    businessHours?: string;
    phone?: string;
    email?: string;
    isActive: boolean;
    order: number;
  }[];
  socialLinks: {
    id: string;
    platform: string;
    url: string;
    icon?: string;
    isActive: boolean;
    order: number;
  }[];
  updatedAt: Date;
}

export interface SeoPageItemDoc {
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

export interface SeoSettingsDoc {
  _id?: ObjectId;
  key: 'seo_settings';
  defaultSeo: {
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
  };
  pages: Record<string, SeoPageItemDoc>;
  robots: {
    allowAll: boolean;
    disallowedPaths: string[];
    customRules?: string;
  };
  structuredData: {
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
  };
  updatedAt: Date;
}

export function resolveMongoUri(): string {
  let currentUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ikoniz-retouch';
  if (process.env.DB_USER && currentUri.includes('<db_username>')) {
    currentUri = currentUri.replace('<db_username>', encodeURIComponent(process.env.DB_USER));
  }
  if (process.env.DB_PASS && currentUri.includes('<db_password>')) {
    currentUri = currentUri.replace('<db_password>', encodeURIComponent(process.env.DB_PASS));
  }
  return currentUri;
}

const dbName = process.env.MONGODB_DB_NAME || 'ikoniz-retouch';

declare global {
  var _mongoClient: MongoClient | null | undefined;
  var _mongoClientPromise: Promise<MongoClient> | undefined;
  var _mongoDb: Db | null | undefined;
  var _mongoConnectPromise: Promise<Db> | null | undefined;
  var _mongoIndexesPromise: Promise<void> | null | undefined;
  var _mongoLastFailureTime: number | undefined;
  var _mongoLastConnectedAt: number | undefined;
}

/**
 * Creates optimal compound indexes on collections in the background.
 * Improves search, filter, and sorting performance by orders of magnitude.
 */
async function ensureIndexes(database: Db): Promise<void> {
  if (globalThis._mongoIndexesPromise) return globalThis._mongoIndexesPromise;

  globalThis._mongoIndexesPromise = (async () => {
    const results = await Promise.allSettled([
      database.collection('inquiries').createIndex({ createdAt: -1 }),
      database.collection('inquiries').createIndex({ status: 1, createdAt: -1 }),
      database.collection('inquiries').createIndex({ type: 1, createdAt: -1 }),
      database.collection('services').createIndex({ isActive: 1, order: 1 }),
      database.collection('services').createIndex(
        { slug: 1 },
        { unique: true, partialFilterExpression: { slug: { $type: 'string', $gt: '' } } }
      ),
      database.collection('projects').createIndex({ isActive: 1, order: 1 }),
      database.collection('projects').createIndex(
        { slug: 1 },
        { unique: true, partialFilterExpression: { slug: { $type: 'string', $gt: '' } } }
      ),
      database.collection('cms_categories').createIndex({ type: 1, normalizedName: 1 }, { unique: true }),
      database.collection('testimonials').createIndex({ isActive: 1, isFeatured: -1, order: 1 }),
      database.collection('pricing_packages').createIndex({ isActive: 1, order: 1 }),
      database.collection('pricing_packages').createIndex(
        { slug: 1 },
        { unique: true, partialFilterExpression: { slug: { $type: 'string', $gt: '' } } }
      ),
      database.collection('client_brands').createIndex({ isActive: 1, order: 1 }),
      database.collection('homepage').createIndex({ key: 1 }, { unique: true }),
      database.collection('about').createIndex({ key: 1 }, { unique: true }),
      database.collection('contact_settings').createIndex({ key: 1 }, { unique: true }),
      database.collection('seo_settings').createIndex({ key: 1 }, { unique: true }),
      database.collection('users').createIndex({ email: 1 }, { unique: true }),
      database.collection('admin_sessions').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
      database.collection('admin_rate_limits').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    ]);

    for (const result of results) {
      if (result.status === 'rejected') {
        console.error('[DB] Index creation failed:', result.reason);
      }
    }
  })();

  return globalThis._mongoIndexesPromise;
}

// Cooldown timer to prevent repetitive connection hangs only when database genuinely fails
const FAILURE_COOLDOWN_MS = 5000;

export function isMongoConnected(): boolean {
  return Boolean(globalThis._mongoDb);
}

export function getMongoStatus() {
  return {
    connected: Boolean(globalThis._mongoDb),
    connecting: Boolean(globalThis._mongoConnectPromise || globalThis._mongoClientPromise),
    lastConnectedAt: globalThis._mongoLastConnectedAt || 0,
    lastFailureTime: globalThis._mongoLastFailureTime || 0,
  };
}

export async function getMongoClient(): Promise<MongoClient> {
  const currentUri = resolveMongoUri();

  // Reuse in-flight or established client promise
  if (globalThis._mongoClientPromise) {
    return globalThis._mongoClientPromise;
  }

  // Fail fast only if a previous connection attempt genuinely failed recently
  const lastFailure = globalThis._mongoLastFailureTime || 0;
  if (lastFailure > 0 && Date.now() - lastFailure < FAILURE_COOLDOWN_MS) {
    throw new Error('MongoDB cooldown active. Falling back to static/cached data.');
  }

  const isBuildPhase = process.env.NEXT_PHASE === 'phase-production-build';
  const parsedTimeout = parseInt(process.env.MONGODB_TIMEOUT_MS || '10000', 10);
  const timeoutMs = isBuildPhase
    ? 4000
    : Number.isFinite(parsedTimeout)
      ? Math.max(parsedTimeout, 10000)
      : 10000;
  const maxPoolSize = isBuildPhase ? 3 : parseInt(process.env.MONGODB_MAX_POOL_SIZE || '20', 10);
  const minPoolSize = isBuildPhase ? 0 : parseInt(process.env.MONGODB_MIN_POOL_SIZE || '2', 10);

  const isAtlas = currentUri.includes('mongodb.net') || currentUri.includes('replicaSet');

  const newClient = new MongoClient(currentUri, {
    ...(isAtlas
      ? {
          serverApi: { version: ServerApiVersion.v1, strict: false, deprecationErrors: true },
        }
      : {}),
    maxPoolSize,
    minPoolSize,
    maxIdleTimeMS: 60000,
    connectTimeoutMS: timeoutMs,
    serverSelectionTimeoutMS: timeoutMs,
    retryWrites: true,
  });

  globalThis._mongoClient = newClient;
  globalThis._mongoClientPromise = newClient
    .connect()
    .then((c) => {
      globalThis._mongoLastFailureTime = 0;
      globalThis._mongoLastConnectedAt = Date.now();
      console.log('You successfully connected to MongoDB!');
      if (!globalThis._mongoDb) {
        const database = c.db(dbName || undefined);
        globalThis._mongoDb = database;
        if (!isBuildPhase) {
          ensureIndexes(database);
        }
      }
      return c;
    })
    .catch((err) => {
      globalThis._mongoLastFailureTime = Date.now();
      globalThis._mongoClientPromise = undefined;
      globalThis._mongoClient = null;
      globalThis._mongoDb = null;
      throw err;
    });

  return globalThis._mongoClientPromise;
}

/**
 * Standard Next.js / Serverless connection function.
 * Connects to MongoDB Atlas using connection pooling and returns the client.
 */
export async function connectToMongoDB(): Promise<MongoClient> {
  try {
    const mongoClient = await getMongoClient();
    return mongoClient;
  } catch (err) {
    console.error('Failed to connect to MongoDB:', err);
    throw err;
  }
}

/**
 * Gracefully terminates MongoDB connection pool when application shuts down.
 */
export async function disconnectFromMongoDB(): Promise<void> {
  if (globalThis._mongoClientPromise) {
    try {
      const c = await globalThis._mongoClientPromise;
      await c.close();
      console.log('MongoDB connection gracefully closed.');
    } finally {
      globalThis._mongoClientPromise = undefined;
      globalThis._mongoClient = null;
      globalThis._mongoDb = null;
      globalThis._mongoConnectPromise = null;
      globalThis._mongoIndexesPromise = null;
    }
  }
}

export async function connectDB(): Promise<Db> {
  if (globalThis._mongoDb) return globalThis._mongoDb;

  if (globalThis._mongoConnectPromise) {
    return globalThis._mongoConnectPromise;
  }

  const lastFailure = globalThis._mongoLastFailureTime || 0;
  if (lastFailure > 0 && Date.now() - lastFailure < FAILURE_COOLDOWN_MS) {
    throw new Error('MongoDB cooldown active. Falling back to static/cached data.');
  }

  globalThis._mongoConnectPromise = (async () => {
    const mongoClient = await getMongoClient();
    const database = mongoClient.db(dbName || undefined);
    globalThis._mongoDb = database;
    globalThis._mongoLastFailureTime = 0;
    globalThis._mongoLastConnectedAt = Date.now();
    ensureIndexes(database);
    return database;
  })().catch((err) => {
    globalThis._mongoLastFailureTime = Date.now();
    globalThis._mongoConnectPromise = null;
    globalThis._mongoDb = null;
    throw err;
  });

  return globalThis._mongoConnectPromise;
}

export async function getDb(): Promise<Db> {
  return connectDB();
}

export async function getUsersCollection(): Promise<Collection<UserDoc>> {
  const database = await connectDB();
  return database.collection<UserDoc>('users');
}

export async function getInquiriesCollection(): Promise<Collection<InquiryDoc>> {
  const database = await connectDB();
  return database.collection<InquiryDoc>('inquiries');
}

export async function getServicesCollection(): Promise<Collection<ServiceDoc>> {
  const database = await connectDB();
  return database.collection<ServiceDoc>('services');
}

export async function getProjectsCollection(): Promise<Collection<ProjectDoc>> {
  const database = await connectDB();
  return database.collection<ProjectDoc>('projects');
}

export async function getTestimonialsCollection(): Promise<Collection<TestimonialDoc>> {
  const database = await connectDB();
  return database.collection<TestimonialDoc>('testimonials');
}

export async function getPricingCollection(): Promise<Collection<PricingPackageDoc>> {
  const database = await connectDB();
  return database.collection<PricingPackageDoc>('pricing_packages');
}

export async function getBrandsCollection(): Promise<Collection<ClientBrandDoc>> {
  const database = await connectDB();
  return database.collection<ClientBrandDoc>('client_brands');
}

export async function getContactCollection(): Promise<Collection<ContactSettingsDoc>> {
  const database = await connectDB();
  return database.collection<ContactSettingsDoc>('contact_settings');
}

export async function getSeoCollection(): Promise<Collection<SeoSettingsDoc>> {
  const database = await connectDB();
  return database.collection<SeoSettingsDoc>('seo_settings');
}

export async function getGridFSBucket(): Promise<GridFSBucket> {
  const database = await connectDB();
  return new GridFSBucket(database, { bucketName: 'uploads' });
}

/**
 * @deprecated Unused legacy GridFS upload helper. Use `uploadMediaBuffer` from `@/lib/media` instead
 * so media metadata, size validation, and MIME checks are applied consistently.
 */
export async function uploadToGridFS(
  filename: string,
  buffer: Buffer,
  contentType?: string
): Promise<ObjectId> {
  const cleanFilename = filename.replace(/^(\/|\\)?uploads(\/|\\)/, '').replace(/\\/g, '/');
  const bucket = await getGridFSBucket();

  try {
    const existing = await bucket.find({ filename: cleanFilename }).toArray();
    for (const item of existing) {
      await bucket.delete(item._id).catch(() => {});
    }
  } catch {
    // Collection might not exist yet
  }

  const uploadStream = bucket.openUploadStream(cleanFilename, {
    metadata: {
      contentType: contentType || 'application/octet-stream',
      uploadedAt: new Date(),
    },
  });

  await new Promise<void>((resolve, reject) => {
    const readable = Readable.from(buffer);
    readable
      .pipe(uploadStream)
      .on('finish', () => resolve())
      .on('error', (err) => reject(err));
  });

  return uploadStream.id;
}

// Auto-warm MongoDB pool on server startup so the very first request hits an active connection
if (typeof window === 'undefined') {
  try {
    getMongoClient().catch(() => {});
  } catch {}
}

