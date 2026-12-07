import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongodb';
import { verifyAuth } from '@/lib/auth';
import { getHomepageSettings, ProcessSettings, ProcessStep } from '@/lib/homepage';
import { sanitizeNoSql } from '@/lib/security';
import { invalidateCache } from '@/lib/cache';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const settings = await getHomepageSettings();
    return NextResponse.json({
      success: true,
      process: settings.process,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to retrieve workflow process settings';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const auth = await verifyAuth(request);
  if (!auth || auth.role !== 'admin') {
    return NextResponse.json(
      { success: false, error: 'Unauthorized. Admin credentials required.' },
      { status: 401 }
    );
  }

  try {
    const rawBody = await request.json();
    const body = sanitizeNoSql(rawBody) as Partial<ProcessSettings>;

    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { success: false, error: 'Invalid workflow settings payload.' },
        { status: 400 }
      );
    }

    // Validate steps if provided
    let cleanSteps: ProcessStep[] | undefined = undefined;
    if (body.steps !== undefined) {
      if (!Array.isArray(body.steps)) {
        return NextResponse.json(
          { success: false, error: 'Steps must be an array of workflow items.' },
          { status: 400 }
        );
      }

      cleanSteps = body.steps.map((st, idx) => ({
        id: st.id || `step_${Date.now()}_${idx}`,
        step: st.step ? String(st.step).trim() : (idx < 9 ? `0${idx + 1}` : `${idx + 1}`),
        title: String(st.title || '').trim(),
        desc: String(st.desc || '').trim(),
        icon: st.icon ? String(st.icon).trim() : 'Sparkles',
        image: st.image ? String(st.image).trim() : '',
        order: typeof st.order === 'number' ? st.order : idx + 1,
        isActive: st.isActive !== undefined ? Boolean(st.isActive) : true,
      }));

      // Validate each step has a title
      for (let i = 0; i < cleanSteps.length; i++) {
        if (!cleanSteps[i].title) {
          return NextResponse.json(
            { success: false, error: `Step #${i + 1} must have a title.` },
            { status: 400 }
          );
        }
      }
    }

    const currentSettings = await getHomepageSettings();

    const updatedProcess: ProcessSettings = {
      badge: body.badge !== undefined ? String(body.badge).trim() : currentSettings.process.badge,
      title: body.title !== undefined ? String(body.title).trim() : currentSettings.process.title,
      subtitle: body.subtitle !== undefined ? String(body.subtitle).trim() : currentSettings.process.subtitle,
      ctaText: body.ctaText !== undefined ? String(body.ctaText).trim() : (currentSettings.process.ctaText || 'Get Free Project Consultation'),
      ctaLink: body.ctaLink !== undefined ? String(body.ctaLink).trim() : (currentSettings.process.ctaLink || 'quote-modal'),
      steps: cleanSteps !== undefined ? cleanSteps : currentSettings.process.steps,
    };

    const db = await connectDB();
    const col = db.collection('homepage');

    await col.updateOne(
      { key: 'homepage_settings' },
      {
        $set: {
          process: updatedProcess,
          updatedAt: new Date(),
        },
      },
      { upsert: true }
    );

    invalidateCache('homepage');
    const refreshed = await getHomepageSettings();

    return NextResponse.json({
      success: true,
      message: 'Workflow & Process steps updated successfully.',
      process: refreshed.process,
    });
  } catch (error: unknown) {
    console.error('Error in PUT /api/workflow:', error);
    const message = error instanceof Error ? error.message : 'Failed to update workflow settings.';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
