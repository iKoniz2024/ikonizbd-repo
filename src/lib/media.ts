import { ObjectId } from 'mongodb';
import { connectDB, getGridFSBucket } from './db/mongodb';
import { Readable } from 'stream';
import sharp from 'sharp';

export const MAX_FILE_SIZE = 15 * 1024 * 1024; // 15MB

export interface MediaUsage {
  collection: string;
  documentId: string;
  label: string;
  fieldPath: string;
}

export interface MediaFileDetails {
  title: string;
  description: string;
  category: string;
  tags: string[];
}

export interface MediaFileMeta {
  _id: string;
  filename: string;
  url: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  usage?: MediaUsage[];
  contentType: string;
  size: number;
  originalSize?: number;
  savingsPercent?: number;
  width?: number;
  height?: number;
  uploadedAt: string;
}

export interface ImageCompressionOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  format?: 'webp' | 'jpeg' | 'png' | 'preserve';
}

export interface CompressedImageResult {
  buffer: Buffer;
  mimeType: string;
  ext: string;
  originalSize: number;
  compressedSize: number;
  savingsPercent: number;
  width?: number;
  height?: number;
}

export class MediaFileInUseError extends Error {
  constructor(filename: string, usages: MediaUsage[] = []) {
    const usageSummary = usages.length
      ? ` Used by: ${usages.map((usage) => `${usage.label} (${usage.fieldPath})`).join(', ')}.`
      : '';
    super(`This image is still referenced by website content and cannot be deleted: ${filename}.${usageSummary}`);
    this.name = 'MediaFileInUseError';
  }
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const MEDIA_REFERENCE_COLLECTIONS = [
  'services',
  'projects',
  'testimonials',
  'pricing_packages',
  'homepage',
  'contact_settings',
  'client_brands',
  'about',
  'seo_settings',
  'homepage_settings',
  'about_settings',
  'inquiries',
  'page_galleries',
];

function getDocumentLabel(document: Record<string, unknown>, collection: string): string {
  const label =
    document.title ||
    document.name ||
    document.clientName ||
    document.companyName ||
    document.pageTitle ||
    document.key ||
    document.slug;

  return `${collection}: ${typeof label === 'string' ? label : String(document._id || 'record')}`;
}

function findReferencedFilenames(value: string, knownReferences: Map<string, string>): string[] {
  const matches = new Set<string>();
  const mediaPathPattern = /\/(?:api\/media|uploads)\/([^/?#"'\\\s]+)/gi;
  let match: RegExpExecArray | null;

  while ((match = mediaPathPattern.exec(value)) !== null) {
    const filename = knownReferences.get(match[1]);
    if (filename) matches.add(filename);
  }

  const filename = knownReferences.get(value.trim());
  if (filename) matches.add(filename);

  return Array.from(matches);
}

function collectMediaUsages(
  value: unknown,
  path: string,
  document: Record<string, unknown>,
  collection: string,
  knownReferences: Map<string, string>,
  usagesByFilename: Map<string, MediaUsage[]>
): void {
  if (typeof value === 'string') {
    for (const filename of findReferencedFilenames(value, knownReferences)) {
      const usages = usagesByFilename.get(filename);
      if (usages) {
        usages.push({
          collection,
          documentId: String(document._id || ''),
          label: getDocumentLabel(document, collection),
          fieldPath: path || '(root)',
        });
      }
    }
    return;
  }

  if (!value || typeof value !== 'object' || value instanceof Date || value instanceof ObjectId) return;

  if (Array.isArray(value)) {
    value.forEach((item, index) =>
      collectMediaUsages(item, `${path}[${index}]`, document, collection, knownReferences, usagesByFilename)
    );
    return;
  }

  for (const [key, nestedValue] of Object.entries(value as Record<string, unknown>)) {
    if (key !== '_id') {
      collectMediaUsages(
        nestedValue,
        path ? `${path}.${key}` : key,
        document,
        collection,
        knownReferences,
        usagesByFilename
      );
    }
  }
}

interface MediaReferenceRewrite {
  value: unknown;
  changed: boolean;
  referenceCount: number;
  removeFromArray: boolean;
}

function rewriteMediaReferences(
  value: unknown,
  references: Set<string>,
  replacementFilename?: string,
  isArrayItem = false
): MediaReferenceRewrite {
  if (typeof value === 'string') {
    if (references.has(value.trim())) {
      return {
        value: replacementFilename || '',
        changed: true,
        referenceCount: 1,
        removeFromArray: !replacementFilename && isArrayItem,
      };
    }

    const referencePattern =
      /((?:https?:\/\/[^/]+)?\/(?:api\/media|uploads)\/)([^/?#"'\\\s]+)((?:[?#][^"'\\\s]*)?)/gi;
    let referenceCount = 0;
    const updated = value.replace(
      referencePattern,
      (reference, prefix: string, filename: string, suffix: string) => {
      if (!references.has(filename)) return reference;
      referenceCount += 1;
        return replacementFilename ? `${prefix}${replacementFilename}${suffix}` : '';
      }
    );

    return {
      value: updated,
      changed: updated !== value,
      referenceCount,
      removeFromArray: !replacementFilename && isArrayItem && updated.trim() === '',
    };
  }

  if (
    !value ||
    typeof value !== 'object' ||
    value instanceof Date ||
    value instanceof ObjectId ||
    Buffer.isBuffer(value)
  ) {
    return { value, changed: false, referenceCount: 0, removeFromArray: false };
  }

  if (Array.isArray(value)) {
    let changed = false;
    let referenceCount = 0;
    const items: unknown[] = [];

    for (const item of value) {
      const rewritten = rewriteMediaReferences(item, references, replacementFilename, true);
      changed ||= rewritten.changed || rewritten.removeFromArray;
      referenceCount += rewritten.referenceCount;
      if (!rewritten.removeFromArray) items.push(rewritten.value);
    }

    return {
      value: changed ? items : value,
      changed,
      referenceCount,
      removeFromArray: false,
    };
  }

  let changed = false;
  let referenceCount = 0;
  const record: Record<string, unknown> = {};
  for (const [key, nestedValue] of Object.entries(value as Record<string, unknown>)) {
    if (key === '_id') {
      record[key] = nestedValue;
      continue;
    }

    const rewritten = rewriteMediaReferences(nestedValue, references, replacementFilename);
    record[key] = rewritten.removeFromArray ? '' : rewritten.value;
    changed ||= rewritten.changed || rewritten.removeFromArray;
    referenceCount += rewritten.referenceCount;
  }

  return {
    value: changed ? record : value,
    changed,
    referenceCount,
    removeFromArray: false,
  };
}

export function rewriteDocumentMediaReferences(
  document: Record<string, unknown>,
  references: Set<string>,
  replacementFilename?: string
): { updates: Record<string, unknown>; referenceCount: number } {
  const updates: Record<string, unknown> = {};
  let referenceCount = 0;

  for (const [key, value] of Object.entries(document)) {
    if (key === '_id') continue;
    const rewritten = rewriteMediaReferences(value, references, replacementFilename);
    if (rewritten.changed) updates[key] = rewritten.value;
    referenceCount += rewritten.referenceCount;
  }

  return { updates, referenceCount };
}

export async function getMediaUsages(filenames: string[]): Promise<Map<string, MediaUsage[]>> {
  const usagesByFilename = new Map<string, MediaUsage[]>(
    filenames.map((filename) => [filename, []])
  );
  if (filenames.length === 0) return usagesByFilename;

  const bucket = await getGridFSBucket();
  const files = await bucket.find({ filename: { $in: filenames } }).toArray();
  const knownReferences = new Map<string, string>();
  for (const filename of filenames) knownReferences.set(filename, filename);
  for (const file of files) knownReferences.set(file._id.toString(), file.filename);

  const database = await connectDB();
  const collectionDocsList = await Promise.all(
    MEDIA_REFERENCE_COLLECTIONS.map(async (collectionName) => ({
      collectionName,
      documents: await database.collection(collectionName).find({}).toArray(),
    }))
  );

  for (const { collectionName, documents } of collectionDocsList) {
    for (const document of documents) {
      collectMediaUsages(
        document,
        '',
        document as Record<string, unknown>,
        collectionName,
        knownReferences,
        usagesByFilename
      );
    }
  }

  return usagesByFilename;
}

export async function detachMediaReferences(filename: string): Promise<number> {
  const bucket = await getGridFSBucket();
  const oldFiles = await bucket.find({ filename }).toArray();
  const references = new Set([filename, ...oldFiles.map((file) => file._id.toString())]);
  let detachedReferences = 0;

  const database = await connectDB();
  for (const collectionName of MEDIA_REFERENCE_COLLECTIONS) {
    const collection = database.collection(collectionName);
    const documents = await collection.find({}).toArray();
    for (const document of documents) {
      const { updates, referenceCount } = rewriteDocumentMediaReferences(
        document as Record<string, unknown>,
        references
      );
      if (Object.keys(updates).length === 0) continue;

      const expectedValues: Record<string, unknown> = {};
      for (const key of Object.keys(updates)) expectedValues[key] = document[key];
      const result = await collection.updateOne(
        { _id: document._id, ...expectedValues },
        { $set: updates }
      );
      detachedReferences += result.modifiedCount ? referenceCount : 0;
    }
  }

  return detachedReferences;
}

export async function replaceMediaReferences(oldFilename: string, newFilename: string): Promise<number> {
  const database = await connectDB();
  const bucket = await getGridFSBucket();
  const oldFiles = await bucket.find({ filename: oldFilename }).toArray();
  const oldReferences = new Set([oldFilename, ...oldFiles.map((file) => file._id.toString())]);
  let replacedReferences = 0;

  for (const collectionName of MEDIA_REFERENCE_COLLECTIONS) {
    const collection = database.collection(collectionName);
    const documents = await collection.find({}).toArray();
    for (const document of documents) {
      const { updates, referenceCount } = rewriteDocumentMediaReferences(
        document as Record<string, unknown>,
        oldReferences,
        newFilename
      );
      if (Object.keys(updates).length === 0) continue;

      const expectedValues: Record<string, unknown> = {};
      for (const key of Object.keys(updates)) expectedValues[key] = document[key];
      const result = await collection.updateOne(
        { _id: document._id, ...expectedValues },
        { $set: updates }
      );
      replacedReferences += result.modifiedCount ? referenceCount : 0;
    }
  }

  return replacedReferences;
}

export async function updateMediaFileDetails(
  filename: string,
  details: MediaFileDetails
): Promise<boolean> {
  const bucket = await getGridFSBucket();
  const files = await bucket.find({ filename }).sort({ uploadDate: -1 }).limit(1).toArray();
  if (files.length === 0) return false;

  const database = await connectDB();
  const result = await database.collection('uploads.files').updateOne(
    { _id: files[0]._id },
    {
      $set: {
        'metadata.title': details.title,
        'metadata.description': details.description,
        'metadata.category': details.category,
        'metadata.tags': details.tags,
      },
    }
  );
  return result.matchedCount > 0;
}

/**
 * Compresses an image buffer using sharp with intelligent format selection,
 * downscaling, EXIF auto-rotation, and metadata optimization.
 */
export async function compressImageBuffer(
  buffer: Buffer,
  detectedMime: string,
  detectedExt: string,
  options: ImageCompressionOptions = {}
): Promise<CompressedImageResult> {
  const originalSize = buffer.length;
  const maxWidth = options.maxWidth || 2048;
  const maxHeight = options.maxHeight || 2048;
  const quality = options.quality || 80;

  try {
    const pipeline = sharp(buffer, { failOn: 'none' })
      .rotate() // Auto-rotate according to EXIF orientation
      .resize({
        width: maxWidth,
        height: maxHeight,
        fit: 'inside',
        withoutEnlargement: true,
      });

    // Default target: modern WebP compression for superior speed & size reduction
    let targetMime = 'image/webp';
    let targetExt = 'webp';
    let finalPipeline = pipeline;

    if (options.format === 'jpeg' || (options.format === 'preserve' && detectedMime === 'image/jpeg')) {
      finalPipeline = pipeline.jpeg({ quality, progressive: true, mozjpeg: true });
      targetMime = 'image/jpeg';
      targetExt = 'jpg';
    } else if (options.format === 'png' || (options.format === 'preserve' && detectedMime === 'image/png')) {
      finalPipeline = pipeline.png({ compressionLevel: 8, palette: true, quality });
      targetMime = 'image/png';
      targetExt = 'png';
    } else {
      // Modern WebP format with near-lossless compression (80-95% file size savings)
      finalPipeline = pipeline.webp({ quality, effort: 4 });
      targetMime = 'image/webp';
      targetExt = 'webp';
    }

    const { data, info } = await finalPipeline.toBuffer({ resolveWithObject: true });
    const compressedSize = data.length;
    const savingsPercent =
      originalSize > 0
        ? Math.max(0, Math.round(((originalSize - compressedSize) / originalSize) * 100))
        : 0;

    return {
      buffer: data,
      mimeType: targetMime,
      ext: targetExt,
      originalSize,
      compressedSize,
      savingsPercent,
      width: info.width,
      height: info.height,
    };
  } catch (err) {
    console.warn('[Image Compression] Sharp compression failed, falling back to original buffer:', err);
    return {
      buffer,
      mimeType: detectedMime,
      ext: detectedExt,
      originalSize,
      compressedSize: originalSize,
      savingsPercent: 0,
    };
  }
}

/**
 * Validates file buffer using magic byte inspection (never trusting client headers)
 */
export function detectAndValidateImageType(buffer: Buffer): { valid: boolean; mimeType?: string; ext?: string; error?: string } {
  if (!buffer || buffer.length < 12) {
    return { valid: false, error: 'File is too small or empty to be a valid image.' };
  }

  // 1. JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { valid: true, mimeType: 'image/jpeg', ext: 'jpg' };
  }

  // 2. PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { valid: true, mimeType: 'image/png', ext: 'png' };
  }

  // 3. WebP: RIFF....WEBP
  // 'RIFF' at 0..3 and 'WEBP' at 8..11
  const isRiff =
    buffer[0] === 0x52 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x46;
  const isWebp =
    buffer[8] === 0x57 && buffer[9] === 0x45 && buffer[10] === 0x42 && buffer[11] === 0x50;
  if (isRiff && isWebp) {
    return { valid: true, mimeType: 'image/webp', ext: 'webp' };
  }

  // 4. AVIF: ....ftypavif or ftypavis or ftypmif1
  const isFtyp =
    buffer[4] === 0x66 && buffer[5] === 0x74 && buffer[6] === 0x79 && buffer[7] === 0x70;
  if (isFtyp) {
    const brand = buffer.toString('ascii', 8, 12);
    if (brand === 'avif' || brand === 'avis' || brand === 'mif1') {
      return { valid: true, mimeType: 'image/avif', ext: 'avif' };
    }
  }

  return {
    valid: false,
    error: 'Unsupported or invalid image format. Supported formats are JPG, JPEG, PNG, WebP, and AVIF.',
  };
}

/**
 * Sanitizes and generates a unique filename
 */
export function sanitizeFilename(originalName: string, ext: string): string {
  const base = originalName
    .replace(/\.[^/.]+$/, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/(^-|-$)/g, '');

  const unique = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
  return `${base || 'image'}-${unique}.${ext}`;
}

/**
 * Uploads a verified buffer to GridFS with automatic WebP/AVIF compression.
 */
export async function uploadMediaBuffer(
  buffer: Buffer,
  originalName: string,
  contentType: string,
  ext: string,
  autoCompress: boolean = true
): Promise<MediaFileMeta> {
  let finalBuffer = buffer;
  let finalMime = contentType;
  let finalExt = ext;
  let originalSize = buffer.length;
  let savingsPercent = 0;
  let width: number | undefined;
  let height: number | undefined;

  if (autoCompress) {
    const compressed = await compressImageBuffer(buffer, contentType, ext);
    finalBuffer = compressed.buffer;
    finalMime = compressed.mimeType;
    finalExt = compressed.ext;
    originalSize = compressed.originalSize;
    savingsPercent = compressed.savingsPercent;
    width = compressed.width;
    height = compressed.height;
  }

  const filename = sanitizeFilename(originalName, finalExt);
  const title = originalName.replace(/\.[^/.]+$/, '').trim() || filename;
  const bucket = await getGridFSBucket();

  const uploadStream = bucket.openUploadStream(filename, {
    metadata: {
      originalName,
      title,
      description: '',
      category: 'Uncategorized',
      tags: [],
      contentType: finalMime,
      size: finalBuffer.length,
      originalSize,
      savingsPercent,
      width,
      height,
      uploadedAt: new Date(),
    },
  });

  await new Promise<void>((resolve, reject) => {
    const readable = Readable.from(finalBuffer);
    readable
      .pipe(uploadStream)
      .on('finish', () => resolve())
      .on('error', (err) => reject(err));
  });

  const fileId = uploadStream.id.toString();

  return {
    _id: fileId,
    filename,
    url: `/api/media/${filename}`,
    title,
    description: '',
    category: 'Uncategorized',
    tags: [],
    contentType: finalMime,
    size: finalBuffer.length,
    originalSize,
    savingsPercent,
    width,
    height,
    uploadedAt: new Date().toISOString(),
  };
}

/**
 * Lists uploaded media files from GridFS (with optional pagination)
 */
export async function listMediaFiles(
  search?: string,
  category?: string,
  options?: { page?: number; limit?: number }
): Promise<MediaFileMeta[]> {
  const bucket = await getGridFSBucket();

  const filters: Record<string, unknown>[] = [];
  if (search && search.trim()) {
    const pattern = new RegExp(escapeRegExp(search.trim()), 'i');
    filters.push({
      $or: [
        { filename: pattern },
        { 'metadata.title': pattern },
        { 'metadata.description': pattern },
        { 'metadata.category': pattern },
        { 'metadata.tags': pattern },
      ],
    });
  }
  if (category && category.trim()) filters.push({ 'metadata.category': category.trim() });
  const filter = filters.length > 1 ? { $and: filters } : filters[0] || {};

  let cursor = bucket.find(filter).sort({ uploadDate: -1 });
  if (options?.limit && options.limit > 0) {
    const page = Math.max(1, options.page || 1);
    cursor = cursor.skip((page - 1) * options.limit).limit(options.limit);
  }
  const files = await cursor.toArray();

  return files.map((file) => {
    const metadata = (file.metadata as Record<string, unknown>) || {};
    return {
      _id: file._id.toString(),
      filename: file.filename,
      url: `/api/media/${file.filename}`,
      title:
        (metadata.title as string) ||
        ((metadata.originalName as string)?.replace(/\.[^/.]+$/, '').trim() || file.filename),
      description: (metadata.description as string) || '',
      category: (metadata.category as string) || 'Uncategorized',
      tags: Array.isArray(metadata.tags)
        ? metadata.tags.filter((tag): tag is string => typeof tag === 'string')
        : [],
      contentType: (metadata.contentType as string) || 'image/jpeg',
      size: file.length || 0,
      originalSize: (metadata.originalSize as number) || file.length || 0,
      savingsPercent: (metadata.savingsPercent as number) || 0,
      width: metadata.width as number | undefined,
      height: metadata.height as number | undefined,
      uploadedAt: file.uploadDate ? file.uploadDate.toISOString() : new Date().toISOString(),
    };
  });
}

/**
 * Deletes a file and all its chunks from GridFS by ID or filename
 */
export async function deleteMediaFile(idOrFilename: string): Promise<boolean> {
  const bucket = await getGridFSBucket();

  let file = null;
  if (ObjectId.isValid(idOrFilename)) {
    const byId = await bucket.find({ _id: new ObjectId(idOrFilename) }).toArray();
    if (byId.length > 0) file = byId[0];
  }

  if (!file) {
    const byName = await bucket.find({ filename: idOrFilename }).toArray();
    if (byName.length > 0) file = byName[0];
  }

  if (!file) return false;

  const usageMap = await getMediaUsages([file.filename]);
  const usages = usageMap.get(file.filename) || [];
  if (usages.length > 0) throw new MediaFileInUseError(file.filename, usages);

  await bucket.delete(file._id);
  return true;
}
