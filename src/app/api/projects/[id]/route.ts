import { NextResponse } from 'next/server';
import { connectDB, getProjectsCollection, ProjectDoc } from '@/lib/db/mongodb';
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
    const col = await getProjectsCollection();

    let query: Record<string, unknown> = { slug: id };
    if (ObjectId.isValid(id)) {
      query = { $or: [{ _id: new ObjectId(id) }, { slug: id }] };
    }

    const project = await col.findOne(query);
    const auth = project && project.isActive === false ? await verifyAuth(request) : null;
    if (!project || (project.isActive === false && (!auth || auth.role !== 'admin'))) {
      return NextResponse.json({ success: false, error: 'Project not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, project });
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
      Omit<ProjectDoc, 'tags' | 'gallery'> & { tags: string[] | string; gallery: string[] | string }
    >;
    const col = await getProjectsCollection();

    const existing = await col.findOne({ _id: new ObjectId(id) });
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Project not found' }, { status: 404 });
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
        'portfolio',
        body.category,
        existing.category
      ))) {
        return NextResponse.json({ success: false, error: 'Choose an active Portfolio category.' }, { status: 400 });
      }
      updateFields.category = body.category.trim();
    }
    if (body.clientType !== undefined) updateFields.clientType = String(body.clientType).trim();
    if (body.turnaroundTime !== undefined) updateFields.turnaroundTime = String(body.turnaroundTime).trim();
    if (body.beforeImage !== undefined) updateFields.beforeImage = String(body.beforeImage).trim();
    if (body.afterImage !== undefined) updateFields.afterImage = String(body.afterImage).trim();
    if (body.description !== undefined) updateFields.description = String(body.description).trim();
    if (body.metrics !== undefined) updateFields.metrics = String(body.metrics).trim();
    if (body.isFeatured !== undefined) updateFields.isFeatured = Boolean(body.isFeatured);
    if (body.isActive !== undefined) updateFields.isActive = Boolean(body.isActive);
    if (body.order !== undefined) updateFields.order = Number(body.order);

    if (body.gallery !== undefined) {
      updateFields.gallery = Array.isArray(body.gallery)
        ? body.gallery.map((g: unknown) => String(g).trim()).filter(Boolean)
        : typeof body.gallery === 'string'
        ? body.gallery.split('\n').map((g: string) => g.trim()).filter(Boolean)
        : [];
    }

    if (body.tags !== undefined) {
      updateFields.tags = Array.isArray(body.tags)
        ? body.tags.map((t: unknown) => String(t).trim()).filter(Boolean)
        : typeof body.tags === 'string'
        ? body.tags.split(',').map((t: string) => t.trim()).filter(Boolean)
        : [];
    }

    await col.updateOne({ _id: new ObjectId(id) }, { $set: updateFields });
    invalidateCache('projects');

    return NextResponse.json({ success: true, message: 'Project updated successfully' });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to update project';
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

    const col = await getProjectsCollection();
    const result = await col.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return NextResponse.json({ success: false, error: 'Project not found' }, { status: 404 });
    }

    invalidateCache('projects');
    return NextResponse.json({ success: true, message: 'Project deleted successfully' });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to delete project';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
