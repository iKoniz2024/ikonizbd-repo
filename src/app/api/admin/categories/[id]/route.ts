import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { verifyAuth } from '@/lib/auth';
import { connectDB } from '@/lib/db/mongodb';
import {
  CmsCategory,
  CmsCategoryDoc,
  normalizeCategoryName,
} from '@/lib/categories';
import { invalidateCache } from '@/lib/cache';
import { sanitizeNoSql } from '@/lib/security';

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
      return NextResponse.json({ success: false, error: 'Invalid category ID.' }, { status: 400 });
    }

    const body = sanitizeNoSql(await request.json()) as {
      name?: string;
      isActive?: boolean;
    };
    const db = await connectDB();
    const categories = db.collection<CmsCategoryDoc>('cms_categories');
    const categoryId = new ObjectId(id);
    const existing = await categories.findOne({ _id: categoryId });
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Category not found.' }, { status: 404 });
    }

    const update: Partial<CmsCategoryDoc> = { updatedAt: new Date() };
    let nextName = existing.name;
    if (body.name !== undefined) {
      nextName = typeof body.name === 'string' ? body.name.trim().replace(/\s+/g, ' ') : '';
      if (!nextName || nextName.length > 80) {
        return NextResponse.json({ success: false, error: 'Category name is required and must be 80 characters or fewer.' }, { status: 400 });
      }

      const normalizedName = normalizeCategoryName(nextName);
      const duplicate = await categories.findOne({
        type: existing.type,
        normalizedName,
        _id: { $ne: categoryId },
      });
      if (duplicate) {
        return NextResponse.json({ success: false, error: 'A category with this name already exists for that type.' }, { status: 409 });
      }

      if (nextName !== existing.name) {
        const collectionName = existing.type === 'service' ? 'services' : 'projects';
        await db.collection(collectionName).updateMany(
          {
            $expr: {
              $eq: [
                { $toLower: { $trim: { input: '$category' } } },
                existing.normalizedName,
              ],
            },
          },
          { $set: { category: nextName, updatedAt: new Date() } }
        );
        update.name = nextName;
        update.normalizedName = normalizedName;
      }
    }

    if (body.isActive !== undefined) {
      if (typeof body.isActive !== 'boolean') {
        return NextResponse.json({ success: false, error: 'Category status must be active or inactive.' }, { status: 400 });
      }
      update.isActive = body.isActive;
    }

    await categories.updateOne({ _id: categoryId }, { $set: update });
    invalidateCache(existing.type === 'service' ? 'services' : 'projects');
    const refreshed = await categories.findOne({ _id: categoryId });
    if (!refreshed?._id) {
      return NextResponse.json({ success: false, error: 'Category was updated but could not be loaded.' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      category: serializeCategory(refreshed as CmsCategoryDoc & { _id: ObjectId }),
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update category';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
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
      return NextResponse.json({ success: false, error: 'Invalid category ID.' }, { status: 400 });
    }

    const db = await connectDB();
    const categories = db.collection<CmsCategoryDoc>('cms_categories');
    const category = await categories.findOne({ _id: new ObjectId(id) });
    if (!category) {
      return NextResponse.json({ success: false, error: 'Category not found.' }, { status: 404 });
    }

    const collectionName = category.type === 'service' ? 'services' : 'projects';
    const usageCount = await db.collection(collectionName).countDocuments({
      $expr: {
        $eq: [
          { $toLower: { $trim: { input: '$category' } } },
          category.normalizedName,
        ],
      },
    });
    if (usageCount > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Cannot delete "${category.name}" while ${usageCount} ${category.type === 'service' ? 'service' : 'portfolio item'}${usageCount === 1 ? ' is' : 's are'} using it. Reassign them first.`,
          usageCount,
        },
        { status: 409 }
      );
    }

    await categories.deleteOne({ _id: category._id });
    invalidateCache(category.type === 'service' ? 'services' : 'projects');
    return NextResponse.json({ success: true, message: 'Category deleted.' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to delete category';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
