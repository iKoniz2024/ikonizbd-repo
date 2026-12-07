import { NextResponse } from 'next/server';
import { Filter } from 'mongodb';
import { getPricingCollection, PricingPackageDoc } from '@/lib/db/mongodb';
import { verifyAuth } from '@/lib/auth';
import { SerializedPricingPackage } from '@/lib/pricing';
import { invalidateCache } from '@/lib/cache';
import { sanitizeNoSql } from '@/lib/security';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || 'active'; // 'all' | 'active' | 'inactive'
    const featured = searchParams.get('featured');
    const service = searchParams.get('service');

    const auth = await verifyAuth(request);
    const isAdmin = auth && auth.role === 'admin';

    const col = await getPricingCollection();

    const filter: Filter<PricingPackageDoc> = {};

    // Only admins can see inactive packages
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

    const andConditions: Record<string, unknown>[] = [];

    if (service && service !== 'all') {
      andConditions.push({
        $or: [
          { serviceId: service },
          { serviceSlug: service },
          { serviceSlug: 'all' },
          { serviceSlug: { $exists: false } },
          { serviceSlug: '' },
        ],
      });
    }

    if (search.trim()) {
      const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escapedSearch, 'i');
      andConditions.push({
        $or: [
          { name: { $regex: regex } },
          { description: { $regex: regex } },
          { serviceTitle: { $regex: regex } },
          { price: { $regex: regex } },
        ],
      });
    }

    if (andConditions.length > 0) {
      filter.$and = andConditions;
    }

    const docs = await col.find(filter).sort({ order: 1, createdAt: 1 }).toArray();

    const packages: SerializedPricingPackage[] = docs.map((doc: PricingPackageDoc) => ({
      _id: doc._id ? doc._id.toString() : doc.slug,
      name: doc.name,
      slug: doc.slug,
      description: doc.description,
      pricePrefix: doc.pricePrefix || '',
      price: doc.price,
      billingType: doc.billingType,
      customPriceLabel: doc.customPriceLabel || `${doc.pricePrefix ? doc.pricePrefix + ' ' : ''}${doc.price} / ${doc.billingType}`,
      features: doc.features || [],
      isPopular: !!doc.isPopular,
      isFeatured: !!doc.isFeatured,
      isActive: doc.isActive !== false,
      order: doc.order || 1,
      ctaText:
        doc.ctaText &&
        !doc.ctaText.toLowerCase().includes('free trial') &&
        !doc.ctaText.toLowerCase().includes('free test')
          ? doc.ctaText
          : 'Get a Quote',
      ctaLink: doc.ctaLink || 'quote-modal',
      serviceId: doc.serviceId || '',
      serviceSlug: doc.serviceSlug || 'all',
      serviceTitle: doc.serviceTitle || 'All Services',
      createdAt: doc.createdAt?.toISOString(),
      updatedAt: doc.updatedAt?.toISOString(),
    }));

    return NextResponse.json({
      success: true,
      packages,
      total: packages.length,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to retrieve pricing packages';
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
    const body = sanitizeNoSql(rawBody) as Partial<PricingPackageDoc & { order: string | number }>;
    const {
      name,
      slug,
      description,
      pricePrefix,
      price,
      billingType,
      customPriceLabel,
      features,
      isPopular,
      isFeatured,
      isActive,
      order,
      ctaText,
      ctaLink,
      serviceId,
      serviceSlug,
      serviceTitle,
    } = body;

    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return NextResponse.json(
        { success: false, error: 'Package name must be at least 2 characters' },
        { status: 400 }
      );
    }

    if (!price || typeof price !== 'string' || price.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Price is required (e.g. $0.49 or Custom)' },
        { status: 400 }
      );
    }

    const generatedSlug = (slug || name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');

    const doc: PricingPackageDoc = {
      name: name.trim(),
      slug: generatedSlug,
      description: (description || '').trim(),
      pricePrefix: (pricePrefix || '').trim(),
      price: price.trim(),
      billingType: (billingType || 'per image').trim(),
      customPriceLabel: (customPriceLabel || '').trim(),
      features: Array.isArray(features) ? features.filter(Boolean) : [],
      isPopular: Boolean(isPopular),
      isFeatured: Boolean(isFeatured),
      isActive: isActive !== false,
      order: typeof order === 'number' ? order : parseInt(String(order || '1'), 10) || 1,
      ctaText: (ctaText || 'Get a Quote').trim(),
      ctaLink: (ctaLink || 'quote-modal').trim(),
      serviceId: (serviceId || '').trim(),
      serviceSlug: (serviceSlug || 'all').trim(),
      serviceTitle: (serviceTitle || 'All Services').trim(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const col = await getPricingCollection();
    const existingSlug = await col.findOne({ slug: generatedSlug }, { projection: { _id: 1 } });
    if (existingSlug) {
      return NextResponse.json(
        { success: false, error: 'A pricing package with this name or slug already exists.' },
        { status: 409 }
      );
    }

    const result = await col.insertOne(doc);
    invalidateCache('pricing');

    const serialized: SerializedPricingPackage = {
      _id: result.insertedId.toString(),
      name: doc.name,
      slug: doc.slug,
      description: doc.description,
      pricePrefix: doc.pricePrefix,
      price: doc.price,
      billingType: doc.billingType,
      customPriceLabel: doc.customPriceLabel || `${doc.pricePrefix ? doc.pricePrefix + ' ' : ''}${doc.price} / ${doc.billingType}`,
      features: doc.features,
      isPopular: doc.isPopular,
      isFeatured: doc.isFeatured,
      isActive: doc.isActive,
      order: doc.order,
      ctaText: doc.ctaText,
      ctaLink: doc.ctaLink,
      serviceSlug: doc.serviceSlug,
      serviceTitle: doc.serviceTitle,
      createdAt: doc.createdAt.toISOString(),
      updatedAt: doc.updatedAt.toISOString(),
    };

    return NextResponse.json({
      success: true,
      message: 'Pricing package created successfully',
      package: serialized,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to create pricing package';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
