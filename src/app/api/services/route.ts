import { NextResponse } from 'next/server';
import { connectDB, getServicesCollection, ServiceDoc } from '@/lib/db/mongodb';

import { verifyAuth } from '@/lib/auth';
import { invalidateCache } from '@/lib/cache';
import { sanitizeNoSql } from '@/lib/security';
import { getPublicServices } from '@/lib/cms';
import { isCmsCategorySelectable } from '@/lib/categories';

export const dynamic = 'force-dynamic';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const getAll = searchParams.get('all') === 'true';

    if (getAll) {
      const auth = await verifyAuth(request);
      if (!auth || auth.role !== 'admin') {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
      }

      const col = await getServicesCollection();
      const services = await col.find({}).sort({ order: 1, createdAt: -1 }).toArray();
      return NextResponse.json({ success: true, count: services.length, services });
    }

    const services = await getPublicServices();
    return NextResponse.json({ success: true, count: services.length, services });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to retrieve services';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await verifyAuth(request);
  if (!auth || auth.role !== 'admin') {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const rawBody = await request.json();
    const body = sanitizeNoSql(rawBody) as Partial<
      Omit<ServiceDoc, 'features' | 'gallery'> & {
        features: string[] | string;
        gallery: string[] | string;
      }
    >;
    const {
      title,
      slug,
      category,
      shortDesc,
      fullDesc,
      startingPrice,
      turnaround,
      features,
      beforeImage,
      afterImage,
      gallery,
      popular,
      isActive,
      order,
    } = body;

    if (!title || typeof category !== 'string' || !category.trim() || !shortDesc || !startingPrice) {
      return NextResponse.json(
        { success: false, error: 'Title, category, short description, and starting price are required.' },
        { status: 400 }
      );
    }

    if (!(await isCmsCategorySelectable(await connectDB(), 'service', category))) {
      return NextResponse.json({ success: false, error: 'Choose an active Services category.' }, { status: 400 });
    }

    const cleanSlug = slugify(slug || title);
    if (!cleanSlug) {
      return NextResponse.json({ success: false, error: 'Valid slug or title required' }, { status: 400 });
    }

    const col = await getServicesCollection();
    const existing = await col.findOne({ slug: cleanSlug });
    if (existing) {
      return NextResponse.json(
        { success: false, error: `A service with slug "${cleanSlug}" already exists.` },
        { status: 409 }
      );
    }

    const featuresArray = Array.isArray(features)
      ? features.map((f: unknown) => String(f).trim()).filter(Boolean)
      : typeof features === 'string'
      ? features.split('\n').map((f: string) => f.trim()).filter(Boolean)
      : [];
    const galleryArray = Array.isArray(gallery)
      ? gallery.map((image: unknown) => String(image).trim()).filter(Boolean)
      : typeof gallery === 'string'
      ? gallery.split('\n').map((image: string) => image.trim()).filter(Boolean)
      : [];

    const newDoc = {
      title: title.trim(),
      slug: cleanSlug,
      category: category.trim(),
      shortDesc: shortDesc.trim(),
      fullDesc: (fullDesc || shortDesc).trim(),
      startingPrice: startingPrice.trim(),
      turnaround: (turnaround || '24 Hours').trim(),
      features: featuresArray,
      beforeImage: (beforeImage || '').trim(),
      afterImage: (afterImage || '').trim(),
      gallery: galleryArray,
      popular: Boolean(popular),
      isActive: isActive !== false,
      order: typeof order === 'number' ? order : 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await col.insertOne(newDoc);
    invalidateCache('services');

    return NextResponse.json(
      { success: true, message: 'Service created successfully', serviceId: result.insertedId },
      { status: 201 }
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to create service';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
