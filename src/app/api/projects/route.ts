import { NextResponse } from 'next/server';
import { connectDB, getProjectsCollection, ProjectDoc } from '@/lib/db/mongodb';

import { verifyAuth } from '@/lib/auth';
import { invalidateCache } from '@/lib/cache';
import { sanitizeNoSql } from '@/lib/security';
import { getPublicProjects } from '@/lib/cms';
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

      const col = await getProjectsCollection();
      const projects = await col.find({}).sort({ order: 1, createdAt: -1 }).toArray();
      return NextResponse.json({ success: true, count: projects.length, projects });
    }
    const projects = await getPublicProjects();
    return NextResponse.json({ success: true, count: projects.length, projects });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to retrieve projects';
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
      Omit<ProjectDoc, 'tags' | 'gallery'> & { tags: string[] | string; gallery: string[] | string }
    >;
    const {
      title,
      slug,
      category,
      clientType,
      turnaroundTime,
      beforeImage,
      afterImage,
      description,
      metrics,
      gallery,
      tags,
      isFeatured,
      isActive,
      order,
    } = body;

    if (!title || typeof category !== 'string' || !category.trim() || !description) {
      return NextResponse.json(
        { success: false, error: 'Title, category, and description are required.' },
        { status: 400 }
      );
    }

    if (!(await isCmsCategorySelectable(await connectDB(), 'portfolio', category))) {
      return NextResponse.json({ success: false, error: 'Choose an active Portfolio category.' }, { status: 400 });
    }

    const cleanSlug = slugify(slug || title);
    if (!cleanSlug) {
      return NextResponse.json({ success: false, error: 'Valid slug or title required' }, { status: 400 });
    }

    const col = await getProjectsCollection();
    const existing = await col.findOne({ slug: cleanSlug });
    if (existing) {
      return NextResponse.json(
        { success: false, error: `A project with slug "${cleanSlug}" already exists.` },
        { status: 409 }
      );
    }

    const galleryArray = Array.isArray(gallery)
      ? gallery.map((g: unknown) => String(g).trim()).filter(Boolean)
      : typeof gallery === 'string'
      ? gallery.split('\n').map((g: string) => g.trim()).filter(Boolean)
      : [];

    const tagsArray = Array.isArray(tags)
      ? tags.map((t: unknown) => String(t).trim()).filter(Boolean)
      : typeof tags === 'string'
      ? tags.split(',').map((t: string) => t.trim()).filter(Boolean)
      : [];

    const newDoc = {
      title: title.trim(),
      slug: cleanSlug,
      category: category.trim(),
      clientType: (clientType || 'Commercial Client').trim(),
      turnaroundTime: (turnaroundTime || '24 Hours').trim(),
      beforeImage: (beforeImage || '').trim(),
      afterImage: (afterImage || '').trim(),
      description: description.trim(),
      metrics: (metrics || 'High Precision Deliverable').trim(),
      gallery: (galleryArray.length > 0 ? galleryArray : [afterImage, beforeImage].filter(Boolean)).map(String),
      tags: tagsArray,
      isFeatured: Boolean(isFeatured),
      isActive: isActive !== false,
      order: typeof order === 'number' ? order : 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await col.insertOne(newDoc);
    invalidateCache('projects');

    return NextResponse.json(
      { success: true, message: 'Project created successfully', projectId: result.insertedId },
      { status: 201 }
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to create project';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
