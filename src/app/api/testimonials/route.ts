import { NextResponse } from 'next/server';
import { Filter } from 'mongodb';
import { getTestimonialsCollection, TestimonialDoc } from '@/lib/db/mongodb';
import { verifyAuth } from '@/lib/auth';
import { SerializedTestimonial } from '@/lib/testimonials';
import { invalidateCache } from '@/lib/cache';
import { sanitizeNoSql } from '@/lib/security';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || 'active'; // 'all' | 'active' | 'inactive'
    const featured = searchParams.get('featured'); // 'true' | 'false'
    const rating = searchParams.get('rating'); // '1' | '2' | '3' | '4' | '5'
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.max(1, Math.min(100, parseInt(searchParams.get('limit') || '50', 10)));

    const auth = await verifyAuth(request);
    const isAdmin = auth && auth.role === 'admin';

    const col = await getTestimonialsCollection();

    const filter: Filter<TestimonialDoc> = {};

    // Only admins can see inactive testimonials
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

    if (rating && !isNaN(parseInt(rating, 10))) {
      filter.rating = parseInt(rating, 10);
    }

    if (search.trim()) {
      const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escapedSearch, 'i');
      filter.$or = [
        { clientName: { $regex: regex } },
        { companyName: { $regex: regex } },
        { designation: { $regex: regex } },
        { quote: { $regex: regex } },
      ];
    }

    const total = await col.countDocuments(filter);
    const totalPages = Math.ceil(total / limit) || 1;
    const skip = (page - 1) * limit;

    const docs = await col
      .find(filter)
      .sort({ order: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .toArray();

    const testimonials: SerializedTestimonial[] = docs.map((doc: TestimonialDoc) => ({
      _id: doc._id ? doc._id.toString() : String(Math.random()),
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
    }));

    return NextResponse.json({
      success: true,
      testimonials,
      total,
      page,
      totalPages,
      limit,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to retrieve testimonials';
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
    const body = sanitizeNoSql(rawBody) as Partial<TestimonialDoc>;
    const {
      clientName,
      designation,
      companyName,
      quote,
      rating,
      avatar,
      companyLogo,
      isFeatured,
      isActive,
      order,
    } = body;

    // Server-side validation
    if (!clientName || typeof clientName !== 'string' || clientName.trim().length < 2) {
      return NextResponse.json(
        { success: false, error: 'Client name must be at least 2 characters' },
        { status: 400 }
      );
    }

    if (!quote || typeof quote !== 'string' || quote.trim().length < 5) {
      return NextResponse.json(
        { success: false, error: 'Review quote must be at least 5 characters' },
        { status: 400 }
      );
    }

    const parsedRating = typeof rating === 'number' ? rating : Math.max(1, Math.min(5, parseInt(String(rating || '5'), 10) || 5));
    const parsedOrder = typeof order === 'number' ? order : parseInt(String(order || '1'), 10) || 1;

    const doc: TestimonialDoc = {
      clientName: clientName.trim(),
      designation: (designation || 'Client').trim(),
      companyName: (companyName || '').trim(),
      quote: quote.trim(),
      rating: parsedRating,
      avatar:
        (avatar || '').trim() ||
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      companyLogo: (companyLogo || '').trim(),
      isFeatured: Boolean(isFeatured),
      isActive: isActive !== false,
      order: parsedOrder,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const col = await getTestimonialsCollection();
    const result = await col.insertOne(doc);
    invalidateCache('testimonials');

    const serialized: SerializedTestimonial = {
      _id: result.insertedId.toString(),
      clientName: doc.clientName,
      designation: doc.designation,
      companyName: doc.companyName,
      avatar: doc.avatar,
      companyLogo: doc.companyLogo,
      quote: doc.quote,
      rating: doc.rating,
      isFeatured: doc.isFeatured,
      isActive: doc.isActive,
      order: doc.order,
      createdAt: doc.createdAt.toISOString(),
      updatedAt: doc.updatedAt.toISOString(),
    };

    return NextResponse.json({
      success: true,
      message: 'Testimonial created successfully',
      testimonial: serialized,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to create testimonial';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
