import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getTestimonialsCollection, TestimonialDoc } from '@/lib/db/mongodb';
import { verifyAuth } from '@/lib/auth';
import { SerializedTestimonial } from '@/lib/testimonials';
import { invalidateCache } from '@/lib/cache';
import { sanitizeNoSql } from '@/lib/security';

export const dynamic = 'force-dynamic';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, error: 'Invalid testimonial ID' }, { status: 400 });
    }

    const col = await getTestimonialsCollection();
    const doc = await col.findOne({ _id: new ObjectId(id) });
    const auth = doc && doc.isActive === false ? await verifyAuth(request) : null;

    if (!doc || (doc.isActive === false && (!auth || auth.role !== 'admin'))) {
      return NextResponse.json({ success: false, error: 'Testimonial not found' }, { status: 404 });
    }

    const serialized: SerializedTestimonial = {
      _id: doc._id!.toString(),
      clientName: doc.clientName,
      designation: doc.designation,
      companyName: doc.companyName,
      avatar: doc.avatar,
      companyLogo: doc.companyLogo || '',
      quote: doc.quote,
      rating: doc.rating,
      isFeatured: doc.isFeatured,
      isActive: doc.isActive,
      order: doc.order,
      createdAt: doc.createdAt?.toISOString(),
      updatedAt: doc.updatedAt?.toISOString(),
    };

    return NextResponse.json({ success: true, testimonial: serialized });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to retrieve testimonial';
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
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, error: 'Invalid testimonial ID' }, { status: 400 });
    }

    const rawBody = await request.json();
    const body = sanitizeNoSql(rawBody) as Partial<TestimonialDoc>;
    const col = await getTestimonialsCollection();

    const existing = await col.findOne({ _id: new ObjectId(id) });
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Testimonial not found' }, { status: 404 });
    }

    const updateFields: Partial<TestimonialDoc> = {
      updatedAt: new Date(),
    };

    if (body.clientName !== undefined) {
      if (typeof body.clientName !== 'string' || body.clientName.trim().length < 2) {
        return NextResponse.json(
          { success: false, error: 'Client name must be at least 2 characters' },
          { status: 400 }
        );
      }
      updateFields.clientName = body.clientName.trim();
    }

    if (body.designation !== undefined) updateFields.designation = String(body.designation).trim();
    if (body.companyName !== undefined) updateFields.companyName = String(body.companyName).trim();

    if (body.quote !== undefined) {
      if (typeof body.quote !== 'string' || body.quote.trim().length < 5) {
        return NextResponse.json(
          { success: false, error: 'Review quote must be at least 5 characters' },
          { status: 400 }
        );
      }
      updateFields.quote = body.quote.trim();
    }

    if (body.rating !== undefined) {
      updateFields.rating = typeof body.rating === 'number' ? body.rating : Math.max(1, Math.min(5, parseInt(String(body.rating || '5'), 10) || 5));
    }

    if (body.avatar !== undefined) updateFields.avatar = String(body.avatar).trim();
    if (body.companyLogo !== undefined) updateFields.companyLogo = String(body.companyLogo).trim();
    if (body.isFeatured !== undefined) updateFields.isFeatured = Boolean(body.isFeatured);
    if (body.isActive !== undefined) updateFields.isActive = Boolean(body.isActive);
    if (body.order !== undefined) updateFields.order = typeof body.order === 'number' ? body.order : parseInt(String(body.order || '1'), 10) || 1;

    await col.updateOne({ _id: new ObjectId(id) }, { $set: updateFields });
    invalidateCache('testimonials');

    const updated = await col.findOne({ _id: new ObjectId(id) });

    const serialized: SerializedTestimonial = {
      _id: updated!._id!.toString(),
      clientName: updated!.clientName,
      designation: updated!.designation,
      companyName: updated!.companyName,
      avatar: updated!.avatar,
      companyLogo: updated!.companyLogo || '',
      quote: updated!.quote,
      rating: updated!.rating,
      isFeatured: updated!.isFeatured,
      isActive: updated!.isActive,
      order: updated!.order,
      createdAt: updated!.createdAt?.toISOString(),
      updatedAt: updated!.updatedAt?.toISOString(),
    };

    return NextResponse.json({
      success: true,
      message: 'Testimonial updated successfully',
      testimonial: serialized,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update testimonial';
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
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, error: 'Invalid testimonial ID' }, { status: 400 });
    }

    const col = await getTestimonialsCollection();
    const result = await col.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return NextResponse.json({ success: false, error: 'Testimonial not found' }, { status: 404 });
    }

    invalidateCache('testimonials');
    return NextResponse.json({
      success: true,
      message: 'Testimonial deleted successfully',
      id,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to delete testimonial';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
