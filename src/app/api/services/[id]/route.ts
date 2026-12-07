import { NextResponse } from 'next/server';
import { connectDB, getServicesCollection, ServiceDoc } from '@/lib/db/mongodb';
import { verifyAuth } from '@/lib/auth';
import { ObjectId } from 'mongodb';
import { invalidateCache } from '@/lib/cache';
import { sanitizeNoSql } from '@/lib/security';
import { isCmsCategorySelectable } from '@/lib/categories';

export const dynamic = 'force-dynamic';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const col = await getServicesCollection();

    let query: Record<string, unknown> = { slug: id };
    if (ObjectId.isValid(id)) {
      query = { $or: [{ _id: new ObjectId(id) }, { slug: id }] };
    }

    const service = await col.findOne(query);
    const auth = service && service.isActive === false ? await verifyAuth(request) : null;
    if (!service || (service.isActive === false && (!auth || auth.role !== 'admin'))) {
      return NextResponse.json({ success: false, error: 'Service not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, service });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Database error';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await verifyAuth(request);
  if (!auth || auth.role !== 'admin') {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, error: 'Invalid ID' }, { status: 400 });
    }

    const rawBody = await request.json();
    const body = sanitizeNoSql(rawBody) as Partial<
      Omit<ServiceDoc, 'features' | 'gallery'> & {
        features: string[] | string;
        gallery: string[] | string;
      }
    >;
    const col = await getServicesCollection();

    const existing = await col.findOne({ _id: new ObjectId(id) });
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Service not found' }, { status: 404 });
    }

    const updateFields: Record<string, unknown> = {
      updatedAt: new Date(),
    };

    if (body.title !== undefined) updateFields.title = String(body.title).trim();
    if (body.slug !== undefined) {
      const cleanSlug = slugify(String(body.slug));
      const conflict = await col.findOne({ slug: cleanSlug, _id: { $ne: new ObjectId(id) } });
      if (conflict) {
        return NextResponse.json({ success: false, error: `Slug "${cleanSlug}" is already in use.` }, { status: 409 });
      }
      updateFields.slug = cleanSlug;
    }
    if (body.category !== undefined) {
      if (typeof body.category !== 'string' || !(await isCmsCategorySelectable(
        await connectDB(),
        'service',
        body.category,
        existing.category
      ))) {
        return NextResponse.json({ success: false, error: 'Choose an active Services category.' }, { status: 400 });
      }
      updateFields.category = body.category.trim();
    }
    if (body.shortDesc !== undefined) updateFields.shortDesc = String(body.shortDesc).trim();
    if (body.fullDesc !== undefined) updateFields.fullDesc = String(body.fullDesc).trim();
    if (body.startingPrice !== undefined) updateFields.startingPrice = String(body.startingPrice).trim();
    if (body.turnaround !== undefined) updateFields.turnaround = String(body.turnaround).trim();
    if (body.beforeImage !== undefined) updateFields.beforeImage = String(body.beforeImage).trim();
    if (body.afterImage !== undefined) updateFields.afterImage = String(body.afterImage).trim();
    if (body.gallery !== undefined) {
      updateFields.gallery = Array.isArray(body.gallery)
        ? body.gallery.map((image: unknown) => String(image).trim()).filter(Boolean)
        : typeof body.gallery === 'string'
        ? body.gallery.split('\n').map((image: string) => image.trim()).filter(Boolean)
        : [];
    }
    if (body.popular !== undefined) updateFields.popular = Boolean(body.popular);
    if (body.isActive !== undefined) updateFields.isActive = Boolean(body.isActive);
    if (body.order !== undefined) updateFields.order = Number(body.order);
    if (body.features !== undefined) {
      updateFields.features = Array.isArray(body.features)
        ? body.features.map((f: unknown) => String(f).trim()).filter(Boolean)
        : typeof body.features === 'string'
        ? body.features.split('\n').map((f: string) => f.trim()).filter(Boolean)
        : [];
    }

    await col.updateOne({ _id: new ObjectId(id) }, { $set: updateFields });
    invalidateCache('services');

    return NextResponse.json({ success: true, message: 'Service updated successfully' });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to update service';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await verifyAuth(request);
  if (!auth || auth.role !== 'admin') {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, error: 'Invalid ID' }, { status: 400 });
    }

    const col = await getServicesCollection();
    const result = await col.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return NextResponse.json({ success: false, error: 'Service not found' }, { status: 404 });
    }

    invalidateCache('services');
    return NextResponse.json({ success: true, message: 'Service deleted successfully' });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to delete service';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
