import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongodb';
import { verifyAuth } from '@/lib/auth';
import { getAboutSettings, AboutSettings } from '@/lib/about';
import { invalidateCache } from '@/lib/cache';
import { sanitizeNoSql } from '@/lib/security';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const settings = await getAboutSettings();
    return NextResponse.json({ success: true, settings });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to retrieve About Us settings';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const auth = await verifyAuth(request);
  if (!auth || auth.role !== 'admin') {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const rawBody = await request.json();
    const body = sanitizeNoSql(rawBody) as Partial<AboutSettings>;

    if (!body || typeof body !== 'object') {
      return NextResponse.json({ success: false, error: 'Invalid settings payload' }, { status: 400 });
    }

    const db = await connectDB();
    const col = db.collection('about');
    const existing = body.locations
      ? await col.findOne({ key: 'about_settings' })
      : null;

    const updateData: Record<string, unknown> = {
      key: 'about_settings',
      updatedAt: new Date(),
    };

    if (body.seo) updateData.seo = body.seo;
    if (body.hero) updateData.hero = body.hero;
    if (body.story) updateData.story = body.story;
    if (body.missionVision) updateData.missionVision = body.missionVision;
    if (body.values) updateData.values = body.values;
    if (Array.isArray(body.stats)) updateData.stats = body.stats;
    if (body.locations) {
      const oldItems = Array.isArray(existing?.locations?.items)
        ? existing.locations.items as Array<Record<string, unknown>>
        : [];
      const oldItemsById = new Map<string, Record<string, unknown>>();
      oldItems.forEach((item) => {
        if (typeof item.id === 'string') oldItemsById.set(item.id, item);
      });
      const incomingItems = Array.isArray(body.locations.items)
        ? body.locations.items.map((item, index) => {
            const previous = oldItemsById.get(item.id) || oldItems[index];
            const preservedLegacyFields: Record<string, unknown> = {};
            if (previous) {
              for (const field of ['name', 'type', 'address', 'country']) {
                if (Object.prototype.hasOwnProperty.call(previous, field)) {
                  preservedLegacyFields[field] = previous[field];
                }
              }
            }
            return { ...item, ...preservedLegacyFields };
          })
        : undefined;

      updateData.locations = {
        ...body.locations,
        ...(incomingItems ? { items: incomingItems } : {}),
      };
    }
    if (body.team) updateData.team = body.team;
    if (body.cta) updateData.cta = body.cta;
    if (Array.isArray(body.sections)) updateData.sections = body.sections;

    await col.updateOne(
      { key: 'about_settings' },
      { $set: updateData },
      { upsert: true }
    );

    invalidateCache('about');
    const refreshed = await getAboutSettings();

    return NextResponse.json({
      success: true,
      message: 'About Us content & layout updated successfully',
      settings: refreshed,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update About Us settings';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
