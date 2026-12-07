import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { verifyAuth } from '@/lib/auth';
import { connectDB } from '@/lib/db/mongodb';
import {
  CmsCategory,
  CmsCategoryDoc,
  CmsCategoryType,
  normalizeCategoryName,
} from '@/lib/categories';
import { sanitizeNoSql } from '@/lib/security';
import { invalidateCache } from '@/lib/cache';

export const dynamic = 'force-dynamic';

function serializeCategory(doc: CmsCategoryDoc & { _id: ObjectId }): CmsCategory {
  return {
    id: doc._id.toString(),
    type: doc.type,
    name: doc.name,
    isActive: doc.isActive,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export async function GET(request: Request) {
  const auth = await verifyAuth(request);
  if (!auth || auth.role !== 'admin') {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const db = await connectDB();
    const categories = db.collection<CmsCategoryDoc>('cms_categories');
    const now = new Date();
    const legacyCategories = await Promise.all([
      db.collection('services').distinct('category'),
      db.collection('projects').distinct('category'),
    ]);

    for (const [typeIndex, type] of (['service', 'portfolio'] as const).entries()) {
      const uniqueNames = new Map<string, string>();
      for (const value of legacyCategories[typeIndex]) {
        if (typeof value !== 'string' || !value.trim()) continue;
        const normalizedName = normalizeCategoryName(value);
        if (!uniqueNames.has(normalizedName)) uniqueNames.set(normalizedName, value.trim());
      }

      await Promise.all(
        Array.from(uniqueNames, ([normalizedName, name]) =>
          categories.updateOne(
            { type, normalizedName },
            {
              $setOnInsert: {
                type,
                name,
                normalizedName,
                isActive: true,
                createdAt: now,
                updatedAt: now,
              },
            },
            { upsert: true }
          )
        )
      );
    }

    const docs = await categories.find({}).sort({ type: 1, name: 1 }).toArray();
    return NextResponse.json(
      { success: true, categories: docs.map(serializeCategory) },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load categories';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await verifyAuth(request);
  if (!auth || auth.role !== 'admin') {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = sanitizeNoSql(await request.json()) as {
      type?: CmsCategoryType;
      name?: string;
    };
    const type = body.type;
    const name = typeof body.name === 'string' ? body.name.trim().replace(/\s+/g, ' ') : '';
    const normalizedName = normalizeCategoryName(name);

    if (type !== 'service' && type !== 'portfolio') {
      return NextResponse.json({ success: false, error: 'Choose Services or Portfolio as the category type.' }, { status: 400 });
    }
    if (!name || name.length > 80) {
      return NextResponse.json({ success: false, error: 'Category name is required and must be 80 characters or fewer.' }, { status: 400 });
    }

    const db = await connectDB();
    const now = new Date();
    const result = await db.collection<CmsCategoryDoc>('cms_categories').updateOne(
      { type, normalizedName },
      {
        $setOnInsert: {
          type,
          name,
          normalizedName,
          isActive: true,
          createdAt: now,
          updatedAt: now,
        },
      },
      { upsert: true }
    );

    if (result.upsertedCount === 0) {
      return NextResponse.json({ success: false, error: 'A category with this name already exists for that type.' }, { status: 409 });
    }

    invalidateCache(type === 'service' ? 'services' : 'projects');
    if (!result.upsertedId) {
      return NextResponse.json({ success: false, error: 'Category was created but its ID was not returned.' }, { status: 500 });
    }

    const category = await db.collection<CmsCategoryDoc>('cms_categories').findOne({
      _id: result.upsertedId,
    });
    if (!category?._id) {
      return NextResponse.json({ success: false, error: 'Category was created but could not be loaded.' }, { status: 500 });
    }

    return NextResponse.json({ success: true, category: serializeCategory(category as CmsCategoryDoc & { _id: ObjectId }) }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to create category';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
