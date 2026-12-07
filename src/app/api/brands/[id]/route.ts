import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getBrandsCollection, ClientBrandDoc } from '@/lib/db/mongodb';
import { verifyAuth } from '@/lib/auth';
import { isValidUrl, SerializedClientBrand } from '@/lib/brands';
import { invalidateCache } from '@/lib/cache';
import { sanitizeNoSql } from '@/lib/security';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: 'Invalid brand ID format.' },
        { status: 400 }
      );
    }

    const col = await getBrandsCollection();
    const doc = await col.findOne({ _id: new ObjectId(id) });
    const auth = doc && doc.isActive === false ? await verifyAuth(request) : null;

    if (!doc || (doc.isActive === false && (!auth || auth.role !== 'admin'))) {
      return NextResponse.json(
        { success: false, message: 'Client brand not found.' },
        { status: 404 }
      );
    }

    const brand: SerializedClientBrand = {
      _id: doc._id?.toString() || '',
      name: doc.name,
      logoUrl: doc.logoUrl || '',
      websiteUrl: doc.websiteUrl || '',
      description: doc.description || '',
      category: doc.category || 'General',
      isFeatured: Boolean(doc.isFeatured),
      isActive: Boolean(doc.isActive),
      order: doc.order ?? 0,
      createdAt: doc.createdAt?.toISOString?.() || new Date().toISOString(),
      updatedAt: doc.updatedAt?.toISOString?.() || new Date().toISOString(),
    };

    return NextResponse.json({ success: true, brand });
  } catch (err: unknown) {
    console.error('Error in GET /api/brands/[id]:', err);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch brand details.',
        error: err instanceof Error ? err.message : 'Unknown server error',
      },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await verifyAuth(request);
    if (!auth || auth.role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Unauthorized. Admin credentials required.' },
        { status: 401 }
      );
    }

    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: 'Invalid brand ID format.' },
        { status: 400 }
      );
    }

    const rawBody = await request.json();
    const body = sanitizeNoSql(rawBody) as Record<string, unknown>;
    const updateFields: Partial<ClientBrandDoc> = {
      updatedAt: new Date(),
    };

    if (body.name !== undefined) {
      if (typeof body.name !== 'string' || !body.name.trim()) {
        return NextResponse.json(
          { success: false, message: 'Company/brand name cannot be empty.' },
          { status: 400 }
        );
      }
      updateFields.name = body.name.trim();
    }

    if (body.websiteUrl !== undefined) {
      if (body.websiteUrl && typeof body.websiteUrl === 'string' && body.websiteUrl.trim()) {
        if (!isValidUrl(body.websiteUrl.trim())) {
          return NextResponse.json(
            {
              success: false,
              message: 'Website URL must be a valid HTTP or HTTPS address.',
            },
            { status: 400 }
          );
        }
        updateFields.websiteUrl = body.websiteUrl.trim();
      } else {
        updateFields.websiteUrl = '';
      }
    }

    if (body.logoUrl !== undefined) updateFields.logoUrl = String(body.logoUrl).trim();
    if (body.description !== undefined) updateFields.description = String(body.description).trim();
    if (body.category !== undefined) updateFields.category = String(body.category).trim() || 'General';
    if (body.isFeatured !== undefined) updateFields.isFeatured = Boolean(body.isFeatured);
    if (body.isActive !== undefined) updateFields.isActive = Boolean(body.isActive);
    if (body.order !== undefined) updateFields.order = Number(body.order) || 0;

    const col = await getBrandsCollection();
    const result = await col.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: updateFields },
      { returnDocument: 'after' }
    );

    if (!result) {
      return NextResponse.json(
        { success: false, message: 'Brand not found or could not be updated.' },
        { status: 404 }
      );
    }

    invalidateCache('brands');

    const updatedBrand: SerializedClientBrand = {
      _id: result._id?.toString() || id,
      name: result.name,
      logoUrl: result.logoUrl || '',
      websiteUrl: result.websiteUrl || '',
      description: result.description || '',
      category: result.category || 'General',
      isFeatured: Boolean(result.isFeatured),
      isActive: Boolean(result.isActive),
      order: result.order ?? 0,
      createdAt: result.createdAt?.toISOString?.() || new Date().toISOString(),
      updatedAt: result.updatedAt?.toISOString?.() || new Date().toISOString(),
    };

    return NextResponse.json({
      success: true,
      message: 'Client brand updated successfully.',
      brand: updatedBrand,
    });
  } catch (err: unknown) {
    console.error('Error in PUT /api/brands/[id]:', err);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to update client brand.',
        error: err instanceof Error ? err.message : 'Unknown server error',
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await verifyAuth(request);
    if (!auth || auth.role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Unauthorized. Admin credentials required.' },
        { status: 401 }
      );
    }

    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: 'Invalid brand ID format.' },
        { status: 400 }
      );
    }

    const col = await getBrandsCollection();
    const result = await col.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { success: false, message: 'Client brand not found.' },
        { status: 404 }
      );
    }

    invalidateCache('brands');

    return NextResponse.json({
      success: true,
      message: 'Client brand deleted successfully.',
    });
  } catch (err: unknown) {
    console.error('Error in DELETE /api/brands/[id]:', err);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to delete client brand.',
        error: err instanceof Error ? err.message : 'Unknown server error',
      },
      { status: 500 }
    );
  }
}
