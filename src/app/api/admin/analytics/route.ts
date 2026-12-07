import { NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';
import { getAnalyticsData, AnalyticsTimeRange } from '@/lib/analytics';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const auth = await verifyAuth(request);
    if (!auth || auth.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Unauthorized access' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const rangeParam = (searchParams.get('range') || '30d') as AnalyticsTimeRange;
    const validRanges: AnalyticsTimeRange[] = ['7d', '30d', '90d', '1y', 'all'];
    const range: AnalyticsTimeRange = validRanges.includes(rangeParam) ? rangeParam : '30d';

    const analytics = await getAnalyticsData(range);

    return NextResponse.json({
      success: true,
      data: analytics,
    });
  } catch (error: unknown) {
    console.error('Failed to get analytics:', error);
    const message = error instanceof Error ? error.message : 'Internal Server Error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
