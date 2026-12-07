import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getPricingCollection, PricingPackageDoc } from '@/lib/db/mongodb';
import { verifyAuth } from '@/lib/auth';
import { SerializedPricingPackage } from '@/lib/pricing';
import { invalidateCache } from '@/lib/cache';
import { sanitizeNoSql } from '@/lib/security';

export const dynamic = 'force-dynamic';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const col = await getPricingCollection();

    let doc: PricingPackageDoc | null = null;
    if (ObjectId.isValid(id)) {
      doc = await col.findOne({ _id: new ObjectId(id) });
    }
    if (!doc) {
      doc = await col.findOne({ slug: id });
    }

    const auth = doc && doc.isActive === false ? await verifyAuth(request) : null;
    if (!doc || (doc.isActive === false && (!auth || auth.role !== 'admin'))) {
      return NextResponse.json({ success: false, error: 'Pricing package not found' }, { status: 404 });
    }

    const serialized: SerializedPricingPackage = {
      _id: doc._id!.toString(),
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
      ctaText: doc.ctaText || 'Get a Quote',
      ctaLink: doc.ctaLink || 'quote-modal',
      serviceId: doc.serviceId || '',
      serviceSlug: doc.serviceSlug || 'all',
      serviceTitle: doc.serviceTitle || 'All Services',
      createdAt: doc.createdAt?.toISOString(),
      updatedAt: doc.updatedAt?.toISOString(),
    };

    return NextResponse.json({ success: true, package: serialized });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to retrieve pricing package';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: RouteParams) {
  const auth = await verifyAuth(request);
  if (!auth || auth.role !== 'admin') {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const col = await getPricingCollection();

    let query: { _id?: ObjectId; slug?: string } = {};
    if (ObjectId.isValid(id)) {
      query = { _id: new ObjectId(id) };
    } else {
      query = { slug: id };
    }

    const existing = await col.findOne(query);
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Pricing package not found' }, { status: 404 });
    }

    const rawBody = await request.json();
    const body = sanitizeNoSql(rawBody) as Partial<PricingPackageDoc & { order: string | number }>;
    const updateFields: Partial<PricingPackageDoc> = {
      updatedAt: new Date(),
    };

    if (body.name !== undefined) {
      if (typeof body.name !== 'string' || body.name.trim().length < 2) {
        return NextResponse.json(
          { success: false, error: 'Package name must be at least 2 characters' },
          { status: 400 }
        );
      }
      updateFields.name = body.name.trim();
    }

    if (body.slug !== undefined) {
      updateFields.slug = String(body.slug)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
    }

    if (body.description !== undefined) updateFields.description = String(body.description).trim();
    if (body.pricePrefix !== undefined) updateFields.pricePrefix = String(body.pricePrefix).trim();
    if (body.price !== undefined) updateFields.price = String(body.price).trim();
    if (body.billingType !== undefined) updateFields.billingType = String(body.billingType).trim();
    if (body.customPriceLabel !== undefined) updateFields.customPriceLabel = String(body.customPriceLabel).trim();
    if (Array.isArray(body.features)) updateFields.features = body.features.filter(Boolean);
    if (body.isPopular !== undefined) updateFields.isPopular = Boolean(body.isPopular);
    if (body.isFeatured !== undefined) updateFields.isFeatured = Boolean(body.isFeatured);
    if (body.isActive !== undefined) updateFields.isActive = Boolean(body.isActive);
    if (body.order !== undefined) updateFields.order = typeof body.order === 'number' ? body.order : parseInt(String(body.order || '1'), 10) || 1;
    if (body.ctaText !== undefined) updateFields.ctaText = String(body.ctaText).trim();
    if (body.ctaLink !== undefined) updateFields.ctaLink = String(body.ctaLink).trim();
    if (body.serviceId !== undefined) updateFields.serviceId = String(body.serviceId).trim();
    if (body.serviceSlug !== undefined) updateFields.serviceSlug = String(body.serviceSlug).trim();
    if (body.serviceTitle !== undefined) updateFields.serviceTitle = String(body.serviceTitle).trim();

    await col.updateOne(query, { $set: updateFields });
    invalidateCache('pricing');

    const updated = await col.findOne(query);

    const serialized: SerializedPricingPackage = {
      _id: updated!._id!.toString(),
      name: updated!.name,
      slug: updated!.slug,
      description: updated!.description,
      pricePrefix: updated!.pricePrefix || '',
      price: updated!.price,
      billingType: updated!.billingType,
      customPriceLabel: updated!.customPriceLabel || `${updated!.pricePrefix ? updated!.pricePrefix + ' ' : ''}${updated!.price} / ${updated!.billingType}`,
      features: updated!.features || [],
      isPopular: !!updated!.isPopular,
      isFeatured: !!updated!.isFeatured,
      isActive: updated!.isActive !== false,
      order: updated!.order || 1,
      ctaText: updated!.ctaText || 'Get a Quote',
      ctaLink: updated!.ctaLink || 'quote-modal',
      serviceId: updated!.serviceId || '',
      serviceSlug: updated!.serviceSlug || 'all',
      serviceTitle: updated!.serviceTitle || 'All Services',
      createdAt: updated!.createdAt?.toISOString(),
      updatedAt: updated!.updatedAt?.toISOString(),
    };

    return NextResponse.json({
      success: true,
      message: 'Pricing package updated successfully',
      package: serialized,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update pricing package';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  const auth = await verifyAuth(request);
  if (!auth || auth.role !== 'admin') {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const col = await getPricingCollection();

    let query: { _id?: ObjectId; slug?: string } = {};
    if (ObjectId.isValid(id)) {
      query = { _id: new ObjectId(id) };
    } else {
      query = { slug: id };
    }

    const result = await col.deleteOne(query);

    if (result.deletedCount === 0) {
      return NextResponse.json({ success: false, error: 'Pricing package not found' }, { status: 404 });
    }

    invalidateCache('pricing');
    return NextResponse.json({
      success: true,
      message: 'Pricing package deleted successfully',
      id,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to delete pricing package';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
