import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongodb';
import { verifyAuth } from '@/lib/auth';
import { getHomepageSettings, HomepageSettings } from '@/lib/homepage';
import { invalidateCache } from '@/lib/cache';
import { sanitizeNoSql } from '@/lib/security';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const settings = await getHomepageSettings();
    return NextResponse.json({ success: true, settings });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to retrieve homepage settings';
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
    const body = sanitizeNoSql(rawBody) as Partial<HomepageSettings>;

    if (!body || typeof body !== 'object') {
      return NextResponse.json({ success: false, error: 'Invalid settings payload' }, { status: 400 });
    }

    const db = await connectDB();
    const col = db.collection('homepage');

    // Clean up fields
    const updateData: Record<string, unknown> = {
      key: 'homepage_settings',
      updatedAt: new Date(),
    };

    if (body.seo) updateData.seo = body.seo;
    if (body.hero) updateData.hero = body.hero;
    if (body.beforeAfter) updateData.beforeAfter = body.beforeAfter;
    if (body.stats) updateData.stats = body.stats;
    if (body.whyUs) updateData.whyUs = body.whyUs;
    if (body.process) updateData.process = body.process;
    if (body.testimonials) updateData.testimonials = body.testimonials;
    if (body.clientLogos) updateData.clientLogos = body.clientLogos;
    if (body.finalCta) updateData.finalCta = body.finalCta;
    if (body.socialLinks) updateData.socialLinks = body.socialLinks;
    if (Array.isArray(body.sections)) {
      updateData.sections = body.sections;
      updateData.dynamicSectionsVersion = 3;
    }

    await col.updateOne(
      { key: 'homepage_settings' },
      { $set: updateData },
      { upsert: true }
    );

    invalidateCache('homepage');
    const refreshed = await getHomepageSettings();

    return NextResponse.json({
      success: true,
      message: 'Homepage content & layout updated successfully',
      settings: refreshed,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update homepage settings';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
