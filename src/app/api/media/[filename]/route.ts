import { NextResponse } from 'next/server';
import { getGridFSBucket } from '@/lib/db/mongodb';
import { verifyAuth } from '@/lib/auth';
import { checkRateLimit, getClientIp, getRateLimitHeaders } from '@/lib/rateLimit';
import { sanitizeNoSql } from '@/lib/security';
import { invalidateCache } from '@/lib/cache';
import {
  deleteMediaFile,
  detachMediaReferences,
  detectAndValidateImageType,
  getMediaUsages,
  MediaFileDetails,
  MediaFileInUseError,
  MAX_FILE_SIZE,
  replaceMediaReferences,
  updateMediaFileDetails,
  uploadMediaBuffer,
} from '@/lib/media';
import { ObjectId } from 'mongodb';
import sharp from 'sharp';

export const dynamic = 'force-dynamic';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
]);

// Bounded in-memory LRU cache for on-demand resized WebP variants (avoids repeat GridFS + sharp work)
const MAX_RESIZE_CACHE_ENTRIES = 50;
const MAX_RESIZE_CACHE_BYTES = 25 * 1024 * 1024;
const resizedImageCache = new Map<string, Buffer>();
let resizedImageCacheBytes = 0;

function getCachedResizedImage(key: string): Buffer | undefined {
  const hit = resizedImageCache.get(key);
  if (!hit) return undefined;
  resizedImageCache.delete(key);
  resizedImageCache.set(key, hit);
  return hit;
}

function setCachedResizedImage(key: string, buffer: Buffer): void {
  if (buffer.length > 5 * 1024 * 1024) return;
  const existing = resizedImageCache.get(key);
  if (existing) {
    resizedImageCacheBytes -= existing.length;
    resizedImageCache.delete(key);
  }
  while (
    resizedImageCache.size >= MAX_RESIZE_CACHE_ENTRIES ||
    resizedImageCacheBytes + buffer.length > MAX_RESIZE_CACHE_BYTES
  ) {
    const oldestKey = resizedImageCache.keys().next().value;
    if (!oldestKey) break;
    const oldest = resizedImageCache.get(oldestKey);
    if (oldest) resizedImageCacheBytes -= oldest.length;
    resizedImageCache.delete(oldestKey);
  }
  resizedImageCache.set(key, buffer);
  resizedImageCacheBytes += buffer.length;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename } = await params;

    // Prevent directory traversal and malicious characters
    if (!filename || typeof filename !== 'string' || filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
      return new NextResponse('Invalid filename', { status: 400 });
    }

    const bucket = await getGridFSBucket();

    // Look up by filename or by ObjectId
    let file = null;
    if (ObjectId.isValid(filename)) {
      const byId = await bucket.find({ _id: new ObjectId(filename) }).toArray();
      if (byId.length > 0) file = byId[0];
    }

    if (!file) {
      const byName = await bucket.find({ filename }).toArray();
      if (byName.length > 0) file = byName[0];
    }

    if (!file) {
      return new NextResponse('Image not found', { status: 404 });
    }

    const metadata = (file.metadata as Record<string, unknown>) || {};
    let contentType = (metadata.contentType as string) || 'image/jpeg';

    // Strictly validate against allowed image MIME types
    if (!ALLOWED_MIME_TYPES.has(contentType)) {
      contentType = 'image/jpeg';
    }

    // Dynamic on-demand responsive image compression & resizing (?w=800&q=80)
    const url = new URL(request.url);
    const rawW = parseInt(url.searchParams.get('w') || '0', 10);
    const targetWidth = Number.isFinite(rawW) ? rawW : 0;
    const rawQ = parseInt(url.searchParams.get('q') || '80', 10);
    const targetQuality = Math.min(Math.max(Number.isFinite(rawQ) ? rawQ : 80, 30), 95);

    const isResized = targetWidth > 0 && targetWidth <= 3840;
    const etag = isResized
      ? `"${file._id.toString()}-w${targetWidth}-q${targetQuality}"`
      : `"${file._id.toString()}"`;

    if (request.headers.get('if-none-match') === etag) {
      return new NextResponse(null, {
        status: 304,
        headers: {
          ETag: etag,
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      });
    }

    if (isResized) {
      const resizeCacheKey = `${file._id.toString()}-w${targetWidth}-q${targetQuality}`;
      const cachedVariant = getCachedResizedImage(resizeCacheKey);
      if (cachedVariant) {
        const headers = new Headers();
        headers.set('Content-Type', 'image/webp');
        headers.set('Content-Length', cachedVariant.length.toString());
        headers.set('Cache-Control', 'public, max-age=31536000, immutable');
        headers.set('ETag', etag);
        headers.set('X-Content-Type-Options', 'nosniff');
        headers.set('X-Frame-Options', 'DENY');
        headers.set('Content-Security-Policy', "default-src 'none'; sandbox");

        return new Response(new Uint8Array(cachedVariant), { status: 200, headers });
      }

      const clientIp = getClientIp(request);
      const rl = await checkRateLimit(`media-resize:${clientIp}`, 60, 60);
      if (!rl.allowed) {
        return NextResponse.json(
          { error: 'Too many image resize requests. Please slow down.' },
          { status: 429, headers: getRateLimitHeaders(rl) }
        );
      }

      try {
        const chunks: Buffer[] = [];
        const downloadStream = bucket.openDownloadStream(file._id);
        for await (const chunk of downloadStream) {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
        }
        const rawBuf = Buffer.concat(chunks);
        const optimizedBuf = await sharp(rawBuf)
          .rotate()
          .resize({ width: targetWidth, withoutEnlargement: true })
          .webp({ quality: targetQuality, effort: 4 })
          .toBuffer();

        setCachedResizedImage(resizeCacheKey, optimizedBuf);

        const headers = new Headers();
        headers.set('Content-Type', 'image/webp');
        headers.set('Content-Length', optimizedBuf.length.toString());
        headers.set('Cache-Control', 'public, max-age=31536000, immutable');
        headers.set('ETag', etag);
        headers.set('X-Content-Type-Options', 'nosniff');
        headers.set('X-Frame-Options', 'DENY');
        headers.set('Content-Security-Policy', "default-src 'none'; sandbox");

        return new Response(new Uint8Array(optimizedBuf), {
          status: 200,
          headers,
        });
      } catch (sharpErr) {
        console.warn('[Media Route] On-demand sharp transform failed, serving original stream:', sharpErr);
      }
    }

    // Stream download from GridFS
    const downloadStream = bucket.openDownloadStream(file._id);

    // Convert Node Readable Stream into Web ReadableStream
    const webStream = new ReadableStream({
      start(controller) {
        downloadStream.on('data', (chunk: Buffer | Uint8Array) => controller.enqueue(chunk));
        downloadStream.on('end', () => controller.close());
        downloadStream.on('error', (err: unknown) => controller.error(err));
      },
      cancel() {
        downloadStream.destroy();
      },
    });

    const headers = new Headers();
    headers.set('Content-Type', contentType);
    headers.set('Content-Length', file.length.toString());
    headers.set('Cache-Control', 'public, max-age=31536000, immutable');
    headers.set('ETag', etag);
    headers.set('ETag', `"${file._id.toString()}"`);

    // Security headers for uploaded media delivery:
    // Prevents MIME-confusion XSS and framing
    headers.set('X-Content-Type-Options', 'nosniff');
    headers.set('X-Frame-Options', 'DENY');
    headers.set('Content-Security-Policy', "default-src 'none'; sandbox");

    return new Response(webStream, {
      status: 200,
      headers,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error retrieving media';
    return new NextResponse(message, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ filename: string }> }
) {
  const auth = await verifyAuth(request);
  if (!auth || auth.role !== 'admin') {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { filename } = await params;
    if (!filename || filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
      return NextResponse.json({ success: false, error: 'Invalid filename' }, { status: 400 });
    }

    const url = new URL(request.url);
    const detachRequested = url.searchParams.get('detach') === 'true';
    const bucket = await getGridFSBucket();
    const existing = ObjectId.isValid(filename)
      ? await bucket.find({ _id: new ObjectId(filename) }).limit(1).toArray()
      : await bucket.find({ filename }).limit(1).toArray();
    if (existing.length === 0) {
      return NextResponse.json({ success: false, error: 'Media file not found' }, { status: 404 });
    }

    const targetFilename = existing[0].filename;
    const detachedReferences = detachRequested ? await detachMediaReferences(targetFilename) : 0;
    if (detachedReferences > 0) invalidateCache('all');
    const usageMap = await getMediaUsages([targetFilename]);
    const usages = usageMap.get(targetFilename) || [];
    if (usages.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'This image is still in use. Replace or detach the listed references before deleting it.',
          usages,
          detachedReferences,
        },
        { status: 409 }
      );
    }

    const deleted = await deleteMediaFile(targetFilename);

    if (!deleted) {
      return NextResponse.json({ success: false, error: 'Media file not found' }, { status: 404 });
    }

    invalidateCache('all');
    return NextResponse.json({
      success: true,
      message: detachRequested
        ? `Detached ${detachedReferences} reference(s) and deleted the image.`
        : 'Media file deleted successfully',
      detachedReferences,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to delete media file';
    const status = error instanceof MediaFileInUseError ? 409 : 500;
    return NextResponse.json({ success: false, error: message }, { status });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ filename: string }> }
) {
  const auth = await verifyAuth(request);
  if (!auth || auth.role !== 'admin') {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { filename } = await params;
    if (!filename || filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
      return NextResponse.json({ success: false, error: 'Invalid filename' }, { status: 400 });
    }

    const sanitizedBody = sanitizeNoSql(await request.json()) as Record<string, unknown>;

    if (sanitizedBody.action === 'detach') {
      const bucket = await getGridFSBucket();
      const existing = await bucket.find({ filename }).limit(1).toArray();
      if (existing.length === 0) {
        return NextResponse.json({ success: false, error: 'Media file not found.' }, { status: 404 });
      }

      const detachedReferences = await detachMediaReferences(filename);
      if (detachedReferences > 0) invalidateCache('all');
      const usageMap = await getMediaUsages([filename]);
      const usages = usageMap.get(filename) || [];
      if (usages.length > 0) {
        return NextResponse.json(
          {
            success: false,
            error: 'Some references could not be detached safely.',
            detachedReferences,
            usages,
          },
          { status: 409 }
        );
      }

      return NextResponse.json({
        success: true,
        message: `Detached ${detachedReferences} reference(s). The image remains in Gallery CMS.`,
        detachedReferences,
        usages: [],
      });
    }

    if (sanitizedBody.action === 'replace-references') {
      const replacementFilename = sanitizedBody.replacementFilename;
      if (
        typeof replacementFilename !== 'string' ||
        !replacementFilename ||
        replacementFilename === filename ||
        replacementFilename.includes('..') ||
        replacementFilename.includes('/') ||
        replacementFilename.includes('\\')
      ) {
        return NextResponse.json({ success: false, error: 'Select a different Gallery image to replace these references.' }, { status: 400 });
      }

      const bucket = await getGridFSBucket();
      const [sourceFile, replacementFile] = await Promise.all([
        bucket.find({ filename }).limit(1).toArray(),
        bucket.find({ filename: replacementFilename }).limit(1).toArray(),
      ]);
      if (!sourceFile.length) {
        return NextResponse.json({ success: false, error: 'Source image not found.' }, { status: 404 });
      }
      if (!replacementFile.length) {
        return NextResponse.json({ success: false, error: 'Replacement Gallery image not found.' }, { status: 404 });
      }

      const replacedReferences = await replaceMediaReferences(filename, replacementFilename);
      if (replacedReferences > 0) invalidateCache('all');
      const remainingUsageMap = await getMediaUsages([filename]);
      const remainingUsages = remainingUsageMap.get(filename) || [];
      if (remainingUsages.length > 0) {
        return NextResponse.json(
          {
            success: false,
            error: 'Some references could not be replaced safely. The original image was kept.',
            replacedReferences,
            usages: remainingUsages,
          },
          { status: 409 }
        );
      }

      return NextResponse.json({
        success: true,
        message: `Replaced ${replacedReferences} reference(s). The original image remains in Gallery CMS.`,
        replacedReferences,
        usages: [],
      });
    }

    const detailsBody = sanitizedBody as Partial<MediaFileDetails>;
    if (
      typeof detailsBody.title !== 'string' ||
      typeof detailsBody.description !== 'string' ||
      typeof detailsBody.category !== 'string' ||
      !Array.isArray(detailsBody.tags)
    ) {
      return NextResponse.json({ success: false, error: 'Invalid image details.' }, { status: 400 });
    }

    const details: MediaFileDetails = {
      title: detailsBody.title.trim(),
      description: detailsBody.description.trim(),
      category: detailsBody.category.trim() || 'Uncategorized',
      tags: detailsBody.tags
        .filter((tag): tag is string => typeof tag === 'string')
        .map((tag) => tag.trim())
        .filter(Boolean)
        .slice(0, 30),
    };

    if (!details.title || details.title.length > 160) {
      return NextResponse.json(
        { success: false, error: 'Image title is required and must be 160 characters or fewer.' },
        { status: 400 }
      );
    }
    if (details.description.length > 1200 || details.category.length > 80) {
      return NextResponse.json(
        { success: false, error: 'Description or category exceeds the allowed length.' },
        { status: 400 }
      );
    }
    if (details.tags.some((tag) => tag.length > 48)) {
      return NextResponse.json({ success: false, error: 'Tags must be 48 characters or fewer.' }, { status: 400 });
    }

    const updated = await updateMediaFileDetails(filename, details);
    if (!updated) {
      return NextResponse.json({ success: false, error: 'Media file not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, details });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update image details.';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ filename: string }> }
) {
  const auth = await verifyAuth(request);
  if (!auth || auth.role !== 'admin') {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  let uploadedFilename = '';
  try {
    const { filename } = await params;
    if (!filename || filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
      return NextResponse.json({ success: false, error: 'Invalid filename' }, { status: 400 });
    }

    const bucket = await getGridFSBucket();
    const existingFiles = await bucket.find({ filename }).sort({ uploadDate: -1 }).limit(1).toArray();
    if (existingFiles.length === 0) {
      return NextResponse.json({ success: false, error: 'Media file not found.' }, { status: 404 });
    }

    const formData = await request.formData();
    const replacement = formData.get('file');
    if (!(replacement instanceof File) || replacement.size === 0) {
      return NextResponse.json({ success: false, error: 'Select a replacement image.' }, { status: 400 });
    }
    if (replacement.size > MAX_FILE_SIZE) {
      return NextResponse.json({ success: false, error: 'Replacement image exceeds the 15MB size limit.' }, { status: 400 });
    }

    const buffer = Buffer.from(await replacement.arrayBuffer());
    const validation = detectAndValidateImageType(buffer);
    if (!validation.valid || !validation.mimeType || !validation.ext) {
      return NextResponse.json(
        { success: false, error: validation.error || 'Invalid replacement image.' },
        { status: 400 }
      );
    }

    const uploaded = await uploadMediaBuffer(buffer, replacement.name, validation.mimeType, validation.ext);
    uploadedFilename = uploaded.filename;

    const oldMetadata = (existingFiles[0].metadata as Record<string, unknown>) || {};
    const details: MediaFileDetails = {
      title:
        (oldMetadata.title as string) ||
        ((oldMetadata.originalName as string)?.replace(/\.[^/.]+$/, '').trim() || filename),
      description: (oldMetadata.description as string) || '',
      category: (oldMetadata.category as string) || 'Uncategorized',
      tags: Array.isArray(oldMetadata.tags)
        ? oldMetadata.tags.filter((tag): tag is string => typeof tag === 'string')
        : [],
    };
    await updateMediaFileDetails(uploaded.filename, details);

    const replacedReferences = await replaceMediaReferences(filename, uploaded.filename);
    if (replacedReferences > 0) invalidateCache('all');
    const remainingUsageMap = await getMediaUsages([filename]);
    const remainingUsages = remainingUsageMap.get(filename) || [];
    if (remainingUsages.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'Some references could not be replaced safely. The original image was kept.',
          replacedReferences,
          usages: remainingUsages,
          replacementFile: { ...uploaded, ...details },
        },
        { status: 409 }
      );
    }

    const deleted = await deleteMediaFile(filename);
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: 'Replacement uploaded, but the original image could not be removed.' },
        { status: 409 }
      );
    }

    const usages = await getMediaUsages([uploaded.filename]);
    return NextResponse.json({
      success: true,
      message: `Image replaced safely in ${replacedReferences} reference(s).`,
      file: { ...uploaded, ...details, usage: usages.get(uploaded.filename) || [] },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to replace image.';
    const status = error instanceof MediaFileInUseError ? 409 : 500;
    const suffix = uploadedFilename
      ? ' The replacement upload was retained; the original file was not deleted.'
      : '';
    return NextResponse.json({ success: false, error: `${message}${suffix}` }, { status });
  }
}
