import { NextResponse } from 'next/server';
import { connectDB, getGridFSBucket } from '@/lib/db/mongodb';
import { verifyAuth } from '@/lib/auth';
import { invalidateCache } from '@/lib/cache';
import { sanitizeNoSql } from '@/lib/security';
import { DEFAULT_PAGE_GALLERIES, type PageGallery } from '@/lib/page-galleries';

export const dynamic = 'force-dynamic';

interface PageGalleryDocument {
  _id: string;
  pageKey: string;
  pageName: string;
  imageFilenames: string[];
  updatedAt: Date;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const requestedPageKey = searchParams.get('pageKey');
    const db = await connectDB();
    const records = await db.collection('page_galleries')
      .find(requestedPageKey ? { pageKey: requestedPageKey } : {})
      .sort({ pageName: 1 })
      .toArray();
    const storedPages: PageGallery[] = records.map((record) => ({
      pageKey: String(record.pageKey || record._id),
      pageName: String(record.pageName || record.pageKey || record._id),
      imageFilenames: Array.isArray(record.imageFilenames)
        ? record.imageFilenames.filter((filename): filename is string => typeof filename === 'string')
        : [],
      updatedAt: record.updatedAt instanceof Date ? record.updatedAt.toISOString() : undefined,
    }));
    const assignedFilenames = Array.from(new Set(storedPages.flatMap((page) => page.imageFilenames)));
    const assignedFiles = assignedFilenames.length
      ? await (await getGridFSBucket())
          .find({ filename: { $in: assignedFilenames } })
          .sort({ uploadDate: -1 })
          .toArray()
      : [];
    const filesByName = new Map(assignedFiles.map((file) => {
      const metadata = (file.metadata as Record<string, unknown>) || {};
      return [
        file.filename,
        {
          filename: file.filename,
          url: `/api/media/${file.filename}`,
          title:
            (metadata.title as string) ||
            ((metadata.originalName as string)?.replace(/\.[^/.]+$/, '').trim() || file.filename),
          contentType: (metadata.contentType as string) || 'image/jpeg',
          width: metadata.width as number | undefined,
          height: metadata.height as number | undefined,
        },
      ] as const;
    }));
    const pages = requestedPageKey
      ? storedPages.length
        ? storedPages
        : DEFAULT_PAGE_GALLERIES.filter((page) => page.pageKey === requestedPageKey)
      : [
          ...DEFAULT_PAGE_GALLERIES.filter((page) => !storedPages.some((stored) => stored.pageKey === page.pageKey)),
          ...storedPages,
        ];

    return NextResponse.json({
      success: true,
      pages: pages.map((page) => ({
        ...page,
        images: page.imageFilenames
          .map((filename) => filesByName.get(filename))
          .filter((file): file is NonNullable<typeof file> => Boolean(file))
          .map((file) => ({
            filename: file.filename,
            url: file.url,
            title: file.title,
            contentType: file.contentType,
            width: file.width,
            height: file.height,
          })),
      })),
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load page galleries.';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const auth = await verifyAuth(request);
  if (!auth || auth.role !== 'admin') {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = sanitizeNoSql(await request.json()) as Record<string, unknown>;
    const pageKey = typeof body.pageKey === 'string' ? body.pageKey.trim() : '';
    const pageName = typeof body.pageName === 'string' ? body.pageName.trim() : '';
    const rawFilenames = body.imageFilenames;

    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(pageKey) || pageKey.length > 60) {
      return NextResponse.json({ success: false, error: 'Page key must contain only lowercase letters, numbers, and hyphens.' }, { status: 400 });
    }
    if (!pageName || pageName.length > 80) {
      return NextResponse.json({ success: false, error: 'Page name is required and must be 80 characters or fewer.' }, { status: 400 });
    }
    if (!Array.isArray(rawFilenames) || rawFilenames.length > 500) {
      return NextResponse.json({ success: false, error: 'Select a valid list of up to 500 images.' }, { status: 400 });
    }
    if (!rawFilenames.every((filename) => typeof filename === 'string' && filename.length > 0 && filename.length <= 255)) {
      return NextResponse.json({ success: false, error: 'Page galleries can only contain valid Gallery images.' }, { status: 400 });
    }

    const imageFilenames = Array.from(new Set(rawFilenames as string[]));
    const bucket = await getGridFSBucket();
    if (imageFilenames.length > 0) {
      const existingFiles = await bucket.find({ filename: { $in: imageFilenames } }).toArray();
      const existingNames = new Set(existingFiles.map((file) => file.filename));
      if (imageFilenames.some((filename) => !existingNames.has(filename))) {
        return NextResponse.json({ success: false, error: 'One or more selected images are no longer in the central Gallery.' }, { status: 400 });
      }
    }

    const now = new Date();
    await (await connectDB()).collection<PageGalleryDocument>('page_galleries').updateOne(
      { _id: pageKey },
      {
        $set: {
          pageKey,
          pageName,
          imageFilenames,
          updatedAt: now,
        },
      },
      { upsert: true }
    );
    invalidateCache('all');

    return NextResponse.json({
      success: true,
      page: { pageKey, pageName, imageFilenames, updatedAt: now.toISOString() },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to save page gallery.';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
