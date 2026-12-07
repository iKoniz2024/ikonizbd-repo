import { NextResponse } from 'next/server';
import { Filter } from 'mongodb';
import { getBrandsCollection, ClientBrandDoc } from '@/lib/db/mongodb';
import { verifyAuth } from '@/lib/auth';
import { isValidUrl, SerializedClientBrand } from '@/lib/brands';
import { invalidateCache } from '@/lib/cache';
import { sanitizeNoSql } from '@/lib/security';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || 'active'; // 'all' | 'active' | 'inactive'
    const featured = searchParams.get('featured');
    const category = searchParams.get('category');

    const auth = await verifyAuth(request);
    const isAdmin = auth && auth.role === 'admin';

    const col = await getBrandsCollection();

    const filter: Filter<ClientBrandDoc> = {};

    // Only authenticated admins can see inactive brands when requested
    if (!isAdmin || status === 'active') {
      filter.isActive = true;
    } else if (status === 'inactive') {
      filter.isActive = false;
    }

    if (featured === 'true') {
      filter.isFeatured = true;
    } else if (featured === 'false') {
      filter.isFeatured = false;
    }

    if (category && category !== 'all') {
      filter.category = category;
    }

    if (search.trim()) {
      const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escapedSearch, 'i');
      filter.$or = [
        { name: { $regex: regex } },
        { description: { $regex: regex } },
        { category: { $regex: regex } },
      ];
    }

    const docs = await col.find(filter).sort({ order: 1, createdAt: -1 }).toArray();

    const brands: SerializedClientBrand[] = docs.map((doc) => ({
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
    }));

    return NextResponse.json({
      success: true,
      count: brands.length,
      brands,
    });
  } catch (err: unknown) {
    console.error('Error in GET /api/brands:', err);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to retrieve client brands.',
        error: err instanceof Error ? err.message : 'Unknown database error',
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const auth = await verifyAuth(request);
    if (!auth || auth.role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Unauthorized. Admin credentials required.' },
        { status: 401 }
      );
    }

    const rawBody = await request.json();
    const body = sanitizeNoSql(rawBody) as Record<string, unknown>;
    const { name, logoUrl, websiteUrl, description, category, isFeatured, isActive, order } = body;

    // Validation
    if (!name || typeof name !== 'string' || !name.trim()) {
      return NextResponse.json(
        { success: false, message: 'Company/brand name is required.' },
        { status: 400 }
      );
    }

    // Validate websiteUrl if provided
    if (websiteUrl && typeof websiteUrl === 'string' && websiteUrl.trim()) {
      if (!isValidUrl(websiteUrl.trim())) {
        return NextResponse.json(
          {
            success: false,
            message: 'Website URL must be a valid HTTP or HTTPS address (e.g. https://brand.com).',
          },
          { status: 400 }
        );
      }
    }

    const col = await getBrandsCollection();

    // Determine default order if not provided
    let calculatedOrder = typeof order === 'number' ? order : 0;
    if (calculatedOrder === 0) {
      const highest = await col.find().sort({ order: -1 }).limit(1).toArray();
      calculatedOrder = highest.length > 0 ? (highest[0].order || 0) + 1 : 1;
    }

    const now = new Date();
    const newBrandDoc: ClientBrandDoc = {
      name: name.trim(),
      logoUrl: typeof logoUrl === 'string' ? logoUrl.trim() : '',
      websiteUrl: typeof websiteUrl === 'string' ? websiteUrl.trim() : '',
      description: typeof description === 'string' ? description.trim() : '',
      category: typeof category === 'string' && category.trim() ? category.trim() : 'General',
      isFeatured: Boolean(isFeatured),
      isActive: isActive !== undefined ? Boolean(isActive) : true,
      order: calculatedOrder,
      createdAt: now,
      updatedAt: now,
    };

    const result = await col.insertOne(newBrandDoc);
    invalidateCache('brands');

    const createdBrand: SerializedClientBrand = {
      _id: result.insertedId.toString(),
      name: newBrandDoc.name,
      logoUrl: newBrandDoc.logoUrl,
      websiteUrl: newBrandDoc.websiteUrl,
      description: newBrandDoc.description,
      category: newBrandDoc.category,
      isFeatured: newBrandDoc.isFeatured,
      isActive: newBrandDoc.isActive,
      order: newBrandDoc.order,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    };

    return NextResponse.json(
      {
        success: true,
        message: 'Client brand record created successfully.',
        brand: createdBrand,
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    console.error('Error in POST /api/brands:', err);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to create client brand.',
        error: err instanceof Error ? err.message : 'Unknown server error',
      },
      { status: 500 }
    );
  }
}
