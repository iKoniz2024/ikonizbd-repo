import { revalidatePath } from 'next/cache';

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

declare global {
  var _globalMemoryCache: Map<string, CacheEntry<unknown>> | undefined;
}

// In-memory cache store persisted globally across Next.js reloads
const memoryCache =
  globalThis._globalMemoryCache ||
  (globalThis._globalMemoryCache = new Map<string, CacheEntry<unknown>>());
const cacheVersions = new Map<string, number>();
let globalCacheVersion = 0;

function isCurrentCacheVersion(key: string, keyVersion: number, globalVersion: number): boolean {
  return cacheVersions.get(key) === keyVersion && globalCacheVersion === globalVersion;
}

function invalidateKey(key: string): void {
  cacheVersions.set(key, (cacheVersions.get(key) || 0) + 1);
  memoryCache.delete(key);
}

/**
 * Retrieves fresh data from in-memory cache or executes the fetcher when the entry expires.
 *
 * @param key Cache key identifier
 * @param ttlSeconds Time-to-live in seconds (default: 3600)
 * @param fetcher Async function to fetch the data
 * @param fallbackValue Optional static fallback data to return instantly if fetcher takes > 80ms
 */
export async function getOrSetCache<T>(
  key: string,
  ttlSeconds: number,
  fetcher: () => Promise<T>,
  fallbackValue?: T
): Promise<T> {
  const now = Date.now();
  const cached = memoryCache.get(key) as CacheEntry<T> | undefined;

  // 1. Fresh cache hit: 0ms instant response
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }

  if (!cacheVersions.has(key)) cacheVersions.set(key, 0);
  const keyVersion = cacheVersions.get(key)!;
  const globalVersion = globalCacheVersion;
  const cacheFreshData = (fresh: T) => {
    if (
      fresh !== undefined &&
      fresh !== null &&
      isCurrentCacheVersion(key, keyVersion, globalVersion)
    ) {
      memoryCache.set(key, {
        data: fresh,
        expiresAt: Date.now() + Math.max(ttlSeconds, 1) * 1000,
      });
    }
  };

  // 2. Always await source fetcher so MongoDB remains the single source of truth;
  // fallbackValue is used strictly for unexpected runtime/connection errors.
  try {
    const data = await fetcher();
    cacheFreshData(data);
    return data;
  } catch (err) {
    if (fallbackValue !== undefined) {
      return fallbackValue;
    }
    throw err;
  }
}

export type CacheTag =
  | 'homepage'
  | 'about'
  | 'services'
  | 'projects'
  | 'testimonials'
  | 'pricing'
  | 'brands'
  | 'workflow'
  | 'contact'
  | 'seo'
  | 'all';

/**
 * Invalidates in-memory cache and triggers Next.js on-demand route revalidation.
 * This guarantees admin updates immediately reflect on the public site without stale data.
 */
export function invalidateCache(tag: CacheTag | CacheTag[]): void {
  const tags = Array.isArray(tag) ? tag : [tag];

  for (const t of tags) {
    switch (t) {
      case 'homepage':
        invalidateKey('homepage_settings');
        invalidateKey('homepage_settings_v2');
        invalidateKey('homepage_settings_v3');
        invalidateKey('homepage_settings_v4');
        invalidateKey('homepage_settings_v5');
        invalidateKey('homepage_settings_v6');
        try {
          revalidatePath('/');
        } catch {}
        break;

      case 'about':
        invalidateKey('about_settings');
        try {
          revalidatePath('/about-us');
          revalidatePath('/');
        } catch {}
        break;

      case 'services':
        invalidateKey('public_services');
        invalidateKey('services_all');
        try {
          revalidatePath('/services');
          revalidatePath('/portfolio');
          revalidatePath('/');
        } catch {}
        break;

      case 'projects':
        invalidateKey('public_projects');
        invalidateKey('projects_all');
        try {
          revalidatePath('/portfolio');
          revalidatePath('/');
        } catch {}
        break;

      case 'testimonials':
        invalidateKey('public_testimonials_featured');
        invalidateKey('public_testimonials_all');
        try {
          revalidatePath('/');
          revalidatePath('/about-us');
        } catch {}
        break;

      case 'pricing':
        for (const k of new Set([...memoryCache.keys(), ...cacheVersions.keys()])) {
          if (k.startsWith('public_pricing_packages')) {
            invalidateKey(k);
          }
        }
        try {
          revalidatePath('/pricing');
          revalidatePath('/services');
          revalidatePath('/');
        } catch {}
        break;

      case 'brands':
        for (const k of new Set([...memoryCache.keys(), ...cacheVersions.keys()])) {
          if (k.startsWith('public_brands')) {
            invalidateKey(k);
          }
        }
        try {
          revalidatePath('/');
          revalidatePath('/about-us');
        } catch {}
        break;

      case 'workflow':
        invalidateKey('workflow_settings');
        try {
          revalidatePath('/');
        } catch {}
        break;

      case 'contact':
        invalidateKey('contact_settings');
        try {
          revalidatePath('/contact-us');
          revalidatePath('/', 'layout');
        } catch {}
        break;

      case 'seo':
        invalidateKey('seo_settings');
        try {
          revalidatePath('/', 'layout');
          revalidatePath('/sitemap.xml');
          revalidatePath('/robots.txt');
        } catch {}
        break;

      case 'all':
        globalCacheVersion += 1;
        memoryCache.clear();
        cacheVersions.clear();
        try {
          revalidatePath('/', 'layout');
        } catch {}
        break;
    }
  }
}
