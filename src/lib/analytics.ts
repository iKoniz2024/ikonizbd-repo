import { getInquiriesCollection, InquiryDoc } from '@/lib/db/mongodb';
import { serializeInquiry, SerializedInquiry } from '@/lib/inquiries';
import type { Filter } from 'mongodb';

export type AnalyticsTimeRange = '7d' | '30d' | '90d' | '1y' | 'all';

export interface TrendDataPoint {
  date: string;
  label: string;
  quotes: number;
  trials: number;
  contact: number;
  total: number;
}

export interface ServiceBreakdownItem {
  service: string;
  count: number;
  percentage: number;
}

export interface TypeBreakdownItem {
  type: 'quote' | 'free_trial' | 'contact';
  label: string;
  count: number;
  percentage: number;
  color: string;
}

export interface RecentActivityItem {
  id: string;
  type: 'inquiry_created' | 'status_changed' | 'note_added';
  title: string;
  detail: string;
  time: string;
  inquiryId?: string;
  status?: string;
}

export interface AnalyticsData {
  metrics: {
    total: number;
    newCount: number;
    inProgressCount: number;
    completedCount: number;
    rejectedCount: number;
    conversionRate: number;
    totalTrendPct: number;
  };
  trendData: TrendDataPoint[];
  monthlyData: TrendDataPoint[];
  typeBreakdown: TypeBreakdownItem[];
  serviceBreakdown: ServiceBreakdownItem[];
  recentInquiries: SerializedInquiry[];
  recentActivities: RecentActivityItem[];
  range: AnalyticsTimeRange;
  startDate: string;
  endDate: string;
}

/**
 * Computes date boundary for a given time range
 */
export function getDateRangeBoundaries(range: AnalyticsTimeRange = '30d') {
  const now = new Date();
  const endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
  let startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  let prevStartDate = new Date(startDate);

  switch (range) {
    case '7d': {
      startDate.setDate(startDate.getDate() - 6);
      prevStartDate.setDate(prevStartDate.getDate() - 13);
      break;
    }
    case '30d': {
      startDate.setDate(startDate.getDate() - 29);
      prevStartDate.setDate(prevStartDate.getDate() - 59);
      break;
    }
    case '90d': {
      startDate.setDate(startDate.getDate() - 89);
      prevStartDate.setDate(prevStartDate.getDate() - 179);
      break;
    }
    case '1y': {
      startDate.setFullYear(startDate.getFullYear() - 1);
      prevStartDate.setFullYear(prevStartDate.getFullYear() - 2);
      break;
    }
    case 'all':
    default: {
      startDate = new Date(2020, 0, 1);
      prevStartDate = new Date(2020, 0, 1);
      break;
    }
  }

  return { startDate, endDate, prevStartDate };
}

/**
 * Fetch and aggregate complete dashboard analytics from MongoDB inquiries
 */
export async function getAnalyticsData(
  range: AnalyticsTimeRange = '30d',
  customStart?: Date,
  customEnd?: Date
): Promise<AnalyticsData> {
  const collection = await getInquiriesCollection();
  const boundaries = getDateRangeBoundaries(range);

  const startDate = customStart || boundaries.startDate;
  const endDate = customEnd || boundaries.endDate;
  const prevStartDate = boundaries.prevStartDate;

  // Current period filter
  const currentFilter: Filter<InquiryDoc> =
    range === 'all'
      ? {}
      : {
          createdAt: {
            $gte: startDate,
            $lte: endDate,
          },
        };

  // Previous period filter for trend computation
  const prevFilter: Filter<InquiryDoc> =
    range === 'all'
      ? {}
      : {
          createdAt: {
            $gte: prevStartDate,
            $lt: startDate,
          },
        };

  interface FacetAggregationResult {
    totalCount: Array<{ count: number }>;
    statusCounts: Array<{ _id: string; count: number }>;
    typeCounts: Array<{ _id: string; count: number }>;
    serviceCounts: Array<{ _id: string; count: number }>;
    dailyTrend: Array<{ _id: { day: string; type: string }; count: number }>;
    monthlyTrend: Array<{ _id: { month: string; type: string }; count: number }>;
  }

  // Execute MongoDB aggregation & lightweight count/recent queries in parallel
  const [
    aggResults,
    prevCount,
    totalAllTime,
    recentDocs,
  ] = await Promise.all([
    collection
      .aggregate<FacetAggregationResult>([
        { $match: currentFilter },
        {
          $addFields: {
            _inferredType: {
              $switch: {
                branches: [
                  { case: { $in: ['$type', ['quote', 'free_trial', 'contact', 'general']] }, then: '$type' },
                  {
                    case: {
                      $or: [
                        { $regexMatch: { input: { $ifNull: ['$source', ''] }, regex: 'trial', options: 'i' } },
                        { $regexMatch: { input: { $ifNull: ['$service', ''] }, regex: 'trial', options: 'i' } },
                      ],
                    },
                    then: 'free_trial',
                  },
                  {
                    case: {
                      $or: [
                        { $regexMatch: { input: { $ifNull: ['$source', ''] }, regex: 'contact', options: 'i' } },
                        { $regexMatch: { input: { $ifNull: ['$service', ''] }, regex: 'contact', options: 'i' } },
                      ],
                    },
                    then: 'contact',
                  },
                ],
                default: 'quote',
              },
            },
          },
        },
        {
          $facet: {
            totalCount: [{ $count: 'count' }],
            statusCounts: [{ $group: { _id: { $ifNull: ['$status', 'new'] }, count: { $sum: 1 } } }],
            typeCounts: [{ $group: { _id: '$_inferredType', count: { $sum: 1 } } }],
            serviceCounts: [
              {
                $group: {
                  _id: {
                    $let: {
                      vars: { trimmed: { $trim: { input: { $ifNull: ['$service', ''] } } } },
                      in: { $cond: [{ $eq: ['$$trimmed', ''] }, 'General Retouching', '$$trimmed'] },
                    },
                  },
                  count: { $sum: 1 },
                },
              },
              { $sort: { count: -1 } },
              { $limit: 6 },
            ],
            dailyTrend: [
              { $match: { createdAt: { $type: 'date' } } },
              {
                $group: {
                  _id: {
                    day: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'UTC' } },
                    type: '$_inferredType',
                  },
                  count: { $sum: 1 },
                },
              },
            ],
            monthlyTrend: [
              { $match: { createdAt: { $type: 'date' } } },
              {
                $group: {
                  _id: {
                    month: { $dateToString: { format: '%Y-%m', date: '$createdAt', timezone: 'UTC' } },
                    type: '$_inferredType',
                  },
                  count: { $sum: 1 },
                },
              },
            ],
          },
        },
      ])
      .toArray(),
    collection.countDocuments(prevFilter),
    collection.countDocuments({}),
    collection.find({}).sort({ createdAt: -1 }).limit(10).toArray(),
  ]);

  const facet = aggResults[0] || {
    totalCount: [],
    statusCounts: [],
    typeCounts: [],
    serviceCounts: [],
    dailyTrend: [],
    monthlyTrend: [],
  };

  // 1. Compute Metric Counts from aggregation buckets
  const total = facet.totalCount[0]?.count ?? 0;
  let newCount = 0;
  let inProgressCount = 0;
  let completedCount = 0;
  let rejectedCount = 0;

  for (const row of facet.statusCounts) {
    if (row._id === 'new') newCount += row.count;
    else if (row._id === 'in_progress') inProgressCount += row.count;
    else if (row._id === 'completed') completedCount += row.count;
    else if (row._id === 'rejected' || row._id === 'cancelled') rejectedCount += row.count;
  }

  let quoteCount = 0;
  let trialCount = 0;
  let contactCount = 0;

  for (const row of facet.typeCounts) {
    if (row._id === 'free_trial') trialCount += row.count;
    else if (row._id === 'contact') contactCount += row.count;
    else quoteCount += row.count;
  }

  const conversionRate = total > 0 ? parseFloat(((completedCount / total) * 100).toFixed(1)) : 0;
  const totalTrendPct =
    prevCount > 0
      ? parseFloat((((total - prevCount) / prevCount) * 100).toFixed(1))
      : total > 0
      ? 100
      : 0;

  // 2. Type Breakdown
  const typeBreakdown: TypeBreakdownItem[] = [
    {
      type: 'quote',
      label: 'Quote Requests',
      count: quoteCount,
      percentage: total > 0 ? Math.round((quoteCount / total) * 100) : 0,
      color: '#0284c7', // sky-600
    },
    {
      type: 'free_trial',
      label: 'Free Trial Requests',
      count: trialCount,
      percentage: total > 0 ? Math.round((trialCount / total) * 100) : 0,
      color: '#9333ea', // purple-600
    },
    {
      type: 'contact',
      label: 'Contact Forms',
      count: contactCount,
      percentage: total > 0 ? Math.round((contactCount / total) * 100) : 0,
      color: '#059669', // emerald-600
    },
  ];

  // 3. Top Services Breakdown
  const serviceBreakdown: ServiceBreakdownItem[] = facet.serviceCounts.map((row) => ({
    service: row._id || 'General Retouching',
    count: row.count,
    percentage: total > 0 ? Math.round((row.count / total) * 100) : 0,
  }));

  // 4. Daily / Monthly Trend Time-Series Generation
  const trendDataMap: Record<string, { quotes: number; trials: number; contact: number; total: number }> = {};
  const monthlyDataMap: Record<string, { quotes: number; trials: number; contact: number; total: number }> = {};

  // Initialize empty timeline buckets so charts have continuous smooth points
  if (range === '7d' || range === '30d') {
    const days = range === '7d' ? 7 : 30;
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      trendDataMap[key] = { quotes: 0, trials: 0, contact: 0, total: 0 };
    }
  } else {
    // Past 6 to 12 months buckets (UTC-aligned with trendDataMap)
    for (let i = 11; i >= 0; i--) {
      const now = new Date();
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
      const key = d.toISOString().slice(0, 7);
      monthlyDataMap[key] = { quotes: 0, trials: 0, contact: 0, total: 0 };
    }
  }

  // Populate aggregated daily & monthly buckets
  for (const row of facet.dailyTrend) {
    const bucket = trendDataMap[row._id.day];
    if (!bucket) continue;
    bucket.total += row.count;
    if (row._id.type === 'free_trial') bucket.trials += row.count;
    else if (row._id.type === 'contact') bucket.contact += row.count;
    else bucket.quotes += row.count;
  }

  for (const row of facet.monthlyTrend) {
    const bucket = monthlyDataMap[row._id.month];
    if (!bucket) continue;
    bucket.total += row.count;
    if (row._id.type === 'free_trial') bucket.trials += row.count;
    else if (row._id.type === 'contact') bucket.contact += row.count;
    else bucket.quotes += row.count;
  }

  const formatDayLabel = (dateStr: string) => {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const mIdx = parseInt(parts[1], 10) - 1;
      return `${monthNames[mIdx]} ${parseInt(parts[2], 10)}`;
    }
    return dateStr;
  };

  const formatMonthLabel = (monthStr: string) => {
    const parts = monthStr.split('-');
    if (parts.length === 2) {
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const mIdx = parseInt(parts[1], 10) - 1;
      return `${monthNames[mIdx]} '${parts[0].slice(-2)}`;
    }
    return monthStr;
  };

  const trendData: TrendDataPoint[] = Object.entries(trendDataMap).map(([date, val]) => ({
    date,
    label: formatDayLabel(date),
    ...val,
  }));

  const monthlyData: TrendDataPoint[] = Object.entries(monthlyDataMap).map(([month, val]) => ({
    date: month,
    label: formatMonthLabel(month),
    ...val,
  }));

  // 5. Recent Inquiries (serialized)
  const recentInquiries = recentDocs.slice(0, 6).map(serializeInquiry);

  // 6. Recent Activity Timeline
  const recentActivities: RecentActivityItem[] = [];

  for (const doc of recentDocs) {
    const serialized = serializeInquiry(doc);

    // 1. Initial creation activity
    recentActivities.push({
      id: `new-${serialized._id}`,
      type: 'inquiry_created',
      title: `New ${serialized.type.replace('_', ' ').toUpperCase()} Lead`,
      detail: `${serialized.fullName} (${serialized.service})`,
      time: serialized.createdAt,
      inquiryId: serialized._id,
      status: serialized.status,
    });

    // 2. Internal notes logged
    if (serialized.internalNotes.length > 0) {
      const latestNote = serialized.internalNotes[serialized.internalNotes.length - 1];
      recentActivities.push({
        id: `note-${latestNote.id}`,
        type: 'note_added',
        title: `Internal Note Added by ${latestNote.author}`,
        detail: `"${latestNote.text.length > 60 ? `${latestNote.text.slice(0, 60)}...` : latestNote.text}" on ${serialized.fullName}'s inquiry`,
        time: latestNote.createdAt,
        inquiryId: serialized._id,
      });
    }

    // 3. Status transition if not new
    if (serialized.status !== 'new' && serialized.updatedAt !== serialized.createdAt) {
      recentActivities.push({
        id: `status-${serialized._id}`,
        type: 'status_changed',
        title: `Status Changed to ${serialized.status.replace('_', ' ').toUpperCase()}`,
        detail: `Client: ${serialized.fullName}`,
        time: serialized.updatedAt,
        inquiryId: serialized._id,
        status: serialized.status,
      });
    }
  }

  // Sort activities chronologically descending
  recentActivities.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());

  return {
    metrics: {
      total: range === 'all' ? totalAllTime : total,
      newCount,
      inProgressCount,
      completedCount,
      rejectedCount,
      conversionRate,
      totalTrendPct,
    },
    trendData: trendData.length > 0 ? trendData : monthlyData,
    monthlyData,
    typeBreakdown,
    serviceBreakdown,
    recentInquiries,
    recentActivities: recentActivities.slice(0, 10),
    range,
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString(),
  };
}
