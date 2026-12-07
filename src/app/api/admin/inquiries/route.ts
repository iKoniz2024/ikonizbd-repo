import { NextResponse } from 'next/server';
import { getInquiriesCollection, InquiryNoteDoc } from '@/lib/db/mongodb';
import { verifyAuth } from '@/lib/auth';
import { ObjectId, Filter } from 'mongodb';
import { sanitizeNoSql } from '@/lib/security';
import {
  serializeInquiry,
  INQUIRY_CSV_HEADER_ROW,
  formatInquiryCsvRow,
  InquiryStatus,
  InquiryDoc,
} from '@/lib/inquiries';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = await verifyAuth(request);
  if (!auth || auth.role !== 'admin') {
    return NextResponse.json({ success: false, error: 'Unauthorized. Admin session required.' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const search = (searchParams.get('search') || searchParams.get('q') || '').trim();
    const type = (searchParams.get('type') || 'all').toLowerCase();
    const status = (searchParams.get('status') || 'all').toLowerCase();
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const isCsvExport = searchParams.get('export') === 'csv';

    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20', 10)));
    const skip = (page - 1) * limit;

    const collection = await getInquiriesCollection();

    // Build MongoDB query filter
    const filter: Filter<InquiryDoc> = {};

    // 1. Text Search across multiple key fields
    if (search) {
      const searchRegex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { fullName: searchRegex },
        { email: searchRegex },
        { phone: searchRegex },
        { company: searchRegex },
        { service: searchRegex },
        { instructions: searchRegex },
        { assignedTo: searchRegex },
      ];
    }

    // 2. Status filter
    if (status && status !== 'all') {
      filter.status = status as InquiryStatus;
    }

    // 3. Type filter
    if (type && type !== 'all') {
      if (type === 'free_trial') {
        filter.$and = filter.$and || [];
        filter.$and.push({
          $or: [
            { type: 'free_trial' },
            { source: /trial/i },
            { service: /trial/i },
            { imageCount: 'Trial (3)' },
            { imageCountRange: 'Trial (3)' },
          ],
        });
      } else if (type === 'contact') {
        filter.$and = filter.$and || [];
        filter.$and.push({
          $or: [{ type: 'contact' }, { source: /contact/i }],
        });
      } else if (type === 'quote') {
        filter.$and = filter.$and || [];
        filter.$and.push({
          $or: [
            { type: 'quote' },
            {
              $and: [
                { type: { $ne: 'contact' } },
                { source: { $not: /contact/i } },
                { source: { $not: /trial/i } },
              ],
            },
          ],
        });
      }
    }

    // 4. Date Range filter
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) {
        filter.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = end;
      }
    }

    // Stream CSV export over a MongoDB cursor so large exports stay bounded in memory
    if (isCsvExport) {
      const encoder = new TextEncoder();
      const cursor = collection.find(filter).sort({ createdAt: -1 }).batchSize(200);

      const stream = new ReadableStream({
        async start(controller) {
          try {
            controller.enqueue(encoder.encode(INQUIRY_CSV_HEADER_ROW));
            for await (const doc of cursor) {
              const row = formatInquiryCsvRow(serializeInquiry(doc));
              controller.enqueue(encoder.encode(`\r\n${row}`));
            }
            controller.close();
          } catch (streamErr) {
            controller.error(streamErr);
          } finally {
            await cursor.close().catch(() => {});
          }
        },
        async cancel() {
          await cursor.close().catch(() => {});
        },
      });

      return new Response(stream, {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="ikoniz-inquiries-${new Date().toISOString().slice(0, 10)}.csv"`,
          'Cache-Control': 'no-store',
        },
      });
    }

    // Calculate pagination and global status counts in 3 parallel queries (vs 7)
    const [rawDocs, total, statusBuckets] = await Promise.all([
      collection.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
      collection.countDocuments(filter),
      collection
        .aggregate<{ _id: string | null; count: number }>([
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ])
        .toArray(),
    ]);

    let totalInquiriesAll = 0;
    let newCount = 0;
    let inProgressCount = 0;
    let completedCount = 0;
    let rejectedCount = 0;

    for (const bucket of statusBuckets) {
      totalInquiriesAll += bucket.count;
      if (bucket._id === 'new') newCount += bucket.count;
      else if (bucket._id === 'in_progress') inProgressCount += bucket.count;
      else if (bucket._id === 'completed') completedCount += bucket.count;
      else if (bucket._id === 'rejected' || bucket._id === 'cancelled') rejectedCount += bucket.count;
    }

    const inquiries = rawDocs.map(serializeInquiry);

    return NextResponse.json({
      success: true,
      inquiries,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
      stats: {
        total: totalInquiriesAll,
        newCount,
        inProgressCount,
        completedCount,
        rejectedCount,
      },
    });
  } catch (err: unknown) {
    console.error('[Admin Inquiries] GET Error:', err);
    const msg = err instanceof Error ? err.message : 'Database query failed';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const auth = await verifyAuth(request);
  if (!auth || auth.role !== 'admin') {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const rawBody = await request.json();
    const body = sanitizeNoSql(rawBody) as {
      id?: string;
      status?: InquiryStatus;
      assignedTo?: string;
      noteText?: string;
      noteAuthor?: string;
    };
    const { id, status, assignedTo, noteText, noteAuthor } = body;

    if (!id || typeof id !== 'string') {
      return NextResponse.json({ success: false, error: 'Valid inquiry ID is required' }, { status: 400 });
    }

    let objectId: ObjectId;
    try {
      objectId = new ObjectId(id);
    } catch {
      return NextResponse.json({ success: false, error: 'Invalid MongoDB ObjectId' }, { status: 400 });
    }

    const collection = await getInquiriesCollection();
    const existing = await collection.findOne({ _id: objectId });
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Inquiry not found' }, { status: 404 });
    }

    // Build update payload
    const updateFields: Partial<InquiryDoc> = {
      updatedAt: new Date(),
    };

    if (status) {
      const allowedStatuses: InquiryStatus[] = ['new', 'in_progress', 'completed', 'rejected', 'cancelled'];
      if (!allowedStatuses.includes(status)) {
        return NextResponse.json(
          { success: false, error: `Invalid status. Allowed values: ${allowedStatuses.join(', ')}` },
          { status: 400 }
        );
      }
      updateFields.status = status;
    }

    if (typeof assignedTo === 'string') {
      updateFields.assignedTo = assignedTo.trim();
    }

    // Handle adding internal note if provided
    let pushOperation: { $push?: { internalNotes: InquiryNoteDoc } } = {};
    if (noteText && typeof noteText === 'string' && noteText.trim()) {
      const newNote: InquiryNoteDoc = {
        id: new ObjectId().toString(),
        text: noteText.trim(),
        author: String(noteAuthor || auth.email || 'Admin').trim(),
        createdAt: new Date(),
      };
      pushOperation = {
        $push: { internalNotes: newNote },
      };
    }

    await collection.updateOne(
      { _id: objectId },
      {
        $set: updateFields,
        ...pushOperation,
      }
    );

    const updatedDoc = await collection.findOne({ _id: objectId });

    return NextResponse.json({
      success: true,
      message: 'Inquiry updated successfully',
      inquiry: updatedDoc ? serializeInquiry(updatedDoc) : null,
    });
  } catch (err: unknown) {
    console.error('[Admin Inquiries] PATCH Error:', err);
    const msg = err instanceof Error ? err.message : 'Failed to update inquiry';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = await verifyAuth(request);
  if (!auth || auth.role !== 'admin') {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    let id = searchParams.get('id');

    if (!id) {
      try {
        const body = sanitizeNoSql(await request.json()) as { id?: unknown };
        id = typeof body?.id === 'string' ? body.id : null;
      } catch {
        // body might be empty
      }
    }

    if (!id || typeof id !== 'string') {
      return NextResponse.json({ success: false, error: 'Inquiry ID is required' }, { status: 400 });
    }

    let objectId: ObjectId;
    try {
      objectId = new ObjectId(id);
    } catch {
      return NextResponse.json({ success: false, error: 'Invalid MongoDB ObjectId' }, { status: 400 });
    }

    const collection = await getInquiriesCollection();
    const result = await collection.deleteOne({ _id: objectId });

    if (result.deletedCount === 0) {
      return NextResponse.json({ success: false, error: 'Inquiry not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: 'Inquiry record deleted successfully',
      deletedId: id,
    });
  } catch (err: unknown) {
    console.error('[Admin Inquiries] DELETE Error:', err);
    const msg = err instanceof Error ? err.message : 'Failed to delete inquiry';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
