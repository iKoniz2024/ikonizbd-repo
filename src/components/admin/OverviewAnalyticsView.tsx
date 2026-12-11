'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Inbox,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Sparkles,
  ArrowRight,
  Layers,
  Briefcase,
  Home,
  Tag,
  PhoneCall,
  Globe,
  UploadCloud,
  Activity,
  FileText,
} from 'lucide-react';
import type {
  AnalyticsData,
  AnalyticsTimeRange,
  TrendDataPoint,
} from '@/lib/analytics';
import type { SerializedInquiry } from '@/lib/inquiries';

interface OverviewAnalyticsViewProps {
  onNavigateTab: (tab: string) => void;
}

// Module-level helper for formatting relative time
function formatTimeAgo(dateStr?: string): string {
  if (!dateStr) return 'Just now';
  const date = new Date(dateStr);
  const time = date.getTime();
  if (isNaN(time)) return 'Recently';
  const now = typeof window !== 'undefined' ? Date.now() : 0;
  if (!now) return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const diffSec = Math.floor((now - time) / 1000);
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function OverviewAnalyticsView({ onNavigateTab }: OverviewAnalyticsViewProps) {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [range, setRange] = useState<AnalyticsTimeRange>('30d');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [hoveredPoint, setHoveredPoint] = useState<TrendDataPoint | null>(null);

  const fetchAnalytics = useCallback(async (timeRange: AnalyticsTimeRange) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/analytics?range=${timeRange}`, {
        cache: 'no-store',
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.error || 'Failed to load analytics');
      }
      setData(result.data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unknown error loading analytics');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchAnalytics(range);
  }, [range, fetchAnalytics]);

  const handleRangeChange = (newRange: AnalyticsTimeRange) => {
    setRange(newRange);
  };

  const rangeButtons: { label: string; value: AnalyticsTimeRange }[] = [
    { label: '7 Days', value: '7d' },
    { label: '30 Days', value: '30d' },
    { label: '90 Days', value: '90d' },
    { label: '1 Year', value: '1y' },
    { label: 'All Time', value: 'all' },
  ];

  // Helper for trend chart SVG path calculation
  const renderTrendChart = (points: TrendDataPoint[]) => {
    if (!points || points.length === 0) {
      return (
        <div className="h-64 flex flex-col items-center justify-center text-slate-400">
          <Activity className="w-8 h-8 mb-2 opacity-50" />
          <p className="text-xs">No activity recorded for this period</p>
        </div>
      );
    }

    const svgWidth = 800;
    const svgHeight = 220;
    const padX = 40;
    const padY = 30;
    const chartW = svgWidth - padX * 2;
    const chartH = svgHeight - padY * 2;

    const maxVal = Math.max(...points.map((p) => p.total), 5);
    const stepX = points.length > 1 ? chartW / (points.length - 1) : chartW;

    const coords = points.map((p, idx) => {
      const x = padX + (points.length > 1 ? idx * stepX : chartW / 2);
      const y = padY + chartH - (p.total / maxVal) * chartH;
      return { x, y, point: p };
    });

    const linePath = coords.reduce((acc, c, idx) => {
      return idx === 0 ? `M ${c.x} ${c.y}` : `${acc} L ${c.x} ${c.y}`;
    }, '');

    const areaPath = coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x} ${padY + chartH} L ${coords[0].x} ${padY + chartH} Z`
      : '';

    // Interval label steps
    const labelStep = Math.max(1, Math.floor(points.length / 6));

    return (
      <div className="relative w-full overflow-hidden select-none">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-56 sm:h-64 overflow-visible"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284c7" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#0284c7" stopOpacity="0.00" />
            </linearGradient>
          </defs>

          {/* Horizontal grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
            const y = padY + chartH * (1 - ratio);
            const val = Math.round(maxVal * ratio);
            return (
              <g key={i}>
                <line
                  x1={padX}
                  y1={y}
                  x2={svgWidth - padX}
                  y2={y}
                  stroke="currentColor"
                  strokeDasharray="4 4"
                  className="text-slate-200 dark:text-slate-800"
                  strokeWidth="1"
                />
                <text
                  x={padX - 8}
                  y={y + 3}
                  textAnchor="end"
                  className="fill-slate-400 dark:fill-slate-500 text-[10px] font-mono"
                >
                  {val}
                </text>
              </g>
            );
          })}

          {/* Area fill */}
          {areaPath && <path d={areaPath} fill="url(#areaGradient)" />}

          {/* Line stroke */}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke="#0284c7"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Hover hit points & circles */}
          {coords.map((c, idx) => (
            <g key={idx} className="cursor-pointer group">
              <circle
                cx={c.x}
                cy={c.y}
                r={hoveredPoint?.date === c.point.date ? 6 : 3.5}
                className={`transition-all ${
                  hoveredPoint?.date === c.point.date
                    ? 'fill-sky-500 stroke-white dark:stroke-slate-900 stroke-2'
                    : 'fill-sky-600'
                }`}
              />
              {/* Invisible larger hover target */}
              <rect
                x={c.x - stepX / 2}
                y={padY}
                width={stepX}
                height={chartH}
                fill="transparent"
                onMouseEnter={() => {
                  setHoveredPoint(c.point);
                }}
                onMouseLeave={() => setHoveredPoint(null)}
              />
            </g>
          ))}

          {/* X axis labels */}
          {coords.map((c, idx) => {
            if (idx % labelStep !== 0 && idx !== coords.length - 1) return null;
            return (
              <text
                key={idx}
                x={c.x}
                y={svgHeight - 8}
                textAnchor="middle"
                className="fill-slate-400 dark:fill-slate-500 text-[10px] font-mono"
              >
                {c.point.label}
              </text>
            );
          })}
        </svg>

        {/* Hover Tooltip Overlay */}
        {hoveredPoint && (
          <div className="absolute top-2 right-4 bg-slate-900/90 dark:bg-slate-800/95 backdrop-blur text-white px-3 py-2 rounded-xl shadow-xl text-xs border border-slate-700 pointer-events-none z-10 space-y-1">
            <p className="font-bold text-sky-400">{hoveredPoint.label} ({hoveredPoint.date})</p>
            <div className="flex items-center justify-between gap-4 text-[11px] text-slate-300">
              <span>Total Inquiries:</span>
              <span className="font-bold text-white">{hoveredPoint.total}</span>
            </div>
            <div className="flex items-center justify-between gap-4 text-[11px] text-slate-300">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-sky-400 inline-block"></span>
                Quotes:
              </span>
              <span className="font-semibold">{hoveredPoint.quotes}</span>
            </div>
            <div className="flex items-center justify-between gap-4 text-[11px] text-slate-300">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block"></span>
                Free Trials:
              </span>
              <span className="font-semibold">{hoveredPoint.trials}</span>
            </div>
            <div className="flex items-center justify-between gap-4 text-[11px] text-slate-300">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-indigo-400 inline-block"></span>
                Contact:
              </span>
              <span className="font-semibold">{hoveredPoint.contact}</span>
            </div>
          </div>
        )}
      </div>
    );
  };

  // Helper for monthly bar chart
  const renderMonthlyBarChart = (monthly: TrendDataPoint[]) => {
    if (!monthly || monthly.length === 0) {
      return (
        <div className="h-48 flex items-center justify-center text-slate-400 text-xs">
          No monthly data available
        </div>
      );
    }

    const maxTotal = Math.max(...monthly.map((m) => m.total), 5);

    return (
      <div className="space-y-3">
        <div className="flex items-end justify-between gap-2 h-44 pt-6 px-2">
          {monthly.map((item, idx) => {
            const heightPct = Math.round((item.total / maxTotal) * 100);
            return (
              <div key={idx} className="flex-1 flex flex-col items-center gap-2 group">
                <span className="text-[10px] font-bold text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">
                  {item.total}
                </span>
                <div className="w-full max-w-[42px] h-32 bg-slate-100 dark:bg-slate-800/60 rounded-xl overflow-hidden flex flex-col justify-end p-0.5 relative">
                  <div
                    style={{ height: `${Math.max(heightPct, 6)}%` }}
                    className="w-full bg-gradient-to-t from-sky-600 to-indigo-500 rounded-lg transition-all duration-500 group-hover:brightness-110 shadow-sm"
                  />
                </div>
                <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-400 whitespace-nowrap">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Header & Range Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400">
              <Activity className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Overview
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Review recent website requests and manage your content.
          </p>
        </div>

        {/* Date Range Selector & Refresh */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center bg-slate-100 dark:bg-slate-800/80 p-1 rounded-2xl border border-slate-200/60 dark:border-slate-700/60">
            {rangeButtons.map((btn) => (
              <button
                key={btn.value}
                onClick={() => handleRangeChange(btn.value)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  range === btn.value
                    ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => fetchAnalytics(range)}
            disabled={loading}
            title="Refresh statistics"
            className="p-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-sky-600' : ''}`} />
          </button>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={() => fetchAnalytics(range)}
            className="font-bold underline hover:no-underline ml-4"
          >
            Retry
          </button>
        </div>
      )}

      {/* KPI Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Total Inquiries */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden group hover:border-sky-500/30 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Total Inquiries
            </span>
            <span className="p-2.5 rounded-2xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400">
              <Inbox className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-3xl font-black text-slate-900 dark:text-white">
              {loading ? '...' : (data?.metrics.total ?? 0)}
            </span>
            {data && data.metrics.totalTrendPct !== 0 && (
              <span
                className={`inline-flex items-center gap-0.5 text-xs font-bold px-2 py-0.5 rounded-full ${
                  data.metrics.totalTrendPct > 0
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400'
                    : 'bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400'
                }`}
              >
                {data.metrics.totalTrendPct > 0 ? (
                  <TrendingUp className="w-3 h-3" />
                ) : (
                  <TrendingDown className="w-3 h-3" />
                )}
                {data.metrics.totalTrendPct > 0 ? '+' : ''}
                {data.metrics.totalTrendPct}%
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Received across Quotes, Trials & Contact
          </p>
        </div>

        {/* Metric 2: New / Actionable Inquiries */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden group hover:border-amber-500/30 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              New / Unhandled
            </span>
            <span className="p-2.5 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
              <Sparkles className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-3xl font-black text-slate-900 dark:text-white">
              {loading ? '...' : (data?.metrics.newCount ?? 0)}
            </span>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400">
              Action Required
            </span>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Awaiting review & triage
            </p>
            <button
              onClick={() => onNavigateTab('inquiries')}
              className="text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-0.5"
            >
              Review
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Metric 3: In Progress Inquiries */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden group hover:border-blue-500/30 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              In Processing
            </span>
            <span className="p-2.5 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
              <Clock className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-3xl font-black text-slate-900 dark:text-white">
              {loading ? '...' : (data?.metrics.inProgressCount ?? 0)}
            </span>
            <span className="text-xs font-semibold text-slate-400">in turnaround</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Samples or edits being prepared
          </p>
        </div>

        {/* Metric 4: Completed / Converted */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden group hover:border-emerald-500/30 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Completed / Won
            </span>
            <span className="p-2.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-3xl font-black text-slate-900 dark:text-white">
              {loading ? '...' : (data?.metrics.completedCount ?? 0)}
            </span>
            {data && (
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
                {data.metrics.conversionRate}% rate
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Successfully closed or delivered
          </p>
        </div>
      </div>

      {/* Inquiry Channels Breakdown Bar */}
      <div className="bg-white dark:bg-slate-900 p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              Lead Acquisition Channels
            </h3>
            <p className="text-xs text-slate-500">
              Breakdown of incoming volume between Quote Requests, Free Trials, and General Inquiries
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(data?.typeBreakdown || []).map((item) => (
            <div
              key={item.type}
              className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  {item.label}
                </span>
                <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                  {item.count} <span className="font-normal text-slate-400">({item.percentage}%)</span>
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  style={{ width: `${item.percentage}%` }}
                  className={`h-full rounded-full ${
                    item.type === 'quote'
                      ? 'bg-sky-500'
                      : item.type === 'free_trial'
                      ? 'bg-emerald-500'
                      : 'bg-indigo-500'
                  }`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Charts Section: Trend Area Chart & Monthly Bar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Area Chart (2 cols) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                Inquiry Trend Progression
              </h3>
              <p className="text-xs text-slate-500">
                Daily lead trajectory for the selected {range} window
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-500">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-500" /> Total
              </span>
            </div>
          </div>

          {loading ? (
            <div className="h-56 sm:h-64 flex items-center justify-center">
              <RefreshCw className="w-6 h-6 animate-spin text-sky-500" />
            </div>
          ) : (
            renderTrendChart(data?.trendData || [])
          )}
        </div>

        {/* Monthly Volume Comparison (1 col) */}
        <div className="bg-white dark:bg-slate-900 p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              Monthly Volume
            </h3>
            <p className="text-xs text-slate-500">
              Inquiries received by calendar month
            </p>
          </div>

          {loading ? (
            <div className="h-44 flex items-center justify-center">
              <RefreshCw className="w-6 h-6 animate-spin text-sky-500" />
            </div>
          ) : (
            renderMonthlyBarChart(data?.monthlyData || [])
          )}
        </div>
      </div>

      {/* Two Column Layout: Services & Recent Inquiries (Left) vs Quick Actions & Recent Activity (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Top Services & Recent Inquiries */}
        <div className="lg:col-span-2 space-y-6">
          {/* Top Requested Services */}
          <div className="bg-white dark:bg-slate-900 p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  Top Requested Services
                </h3>
                <p className="text-xs text-slate-500">
                  Most popular editing packages selected by clients
                </p>
              </div>
              <button
                onClick={() => onNavigateTab('services')}
                className="text-xs font-bold text-sky-600 dark:text-sky-400 hover:underline flex items-center gap-1"
              >
                Manage Services
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {data?.serviceBreakdown && data.serviceBreakdown.length > 0 ? (
              <div className="space-y-3">
                {data.serviceBreakdown.map((srv, idx) => (
                  <div
                    key={srv.service}
                    className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-6 h-6 rounded-xl bg-sky-100 dark:bg-sky-950 text-sky-600 dark:text-sky-400 text-xs font-black flex items-center justify-center shrink-0">
                        #{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                          {srv.service}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {srv.count} requests • {srv.percentage}% of all service leads
                        </p>
                      </div>
                    </div>
                    <div className="w-24 sm:w-32 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden shrink-0">
                      <div
                        style={{ width: `${srv.percentage}%` }}
                        className="h-full bg-gradient-to-r from-sky-500 to-indigo-500 rounded-full"
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 py-6 text-center">
                No service breakdown data available yet.
              </p>
            )}
          </div>

          {/* Recent Inquiries Quick Table */}
          <div className="bg-white dark:bg-slate-900 p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  Recent Inquiries
                </h3>
                <p className="text-xs text-slate-500">
                  Latest leads submitted across web portals
                </p>
              </div>
              <button
                onClick={() => onNavigateTab('inquiries')}
                className="text-xs font-bold text-sky-600 dark:text-sky-400 hover:underline flex items-center gap-1"
              >
                View All Leads
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {data?.recentInquiries && data.recentInquiries.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-[680px] w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400">
                      <th className="pb-2.5 font-bold">Client / Company</th>
                      <th className="pb-2.5 font-bold">Type</th>
                      <th className="pb-2.5 font-bold">Service</th>
                      <th className="pb-2.5 font-bold">Status</th>
                      <th className="pb-2.5 font-bold text-right">Received</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    {data.recentInquiries.slice(0, 5).map((inq: SerializedInquiry) => (
                      <tr
                        key={inq._id}
                        onClick={() => onNavigateTab('inquiries')}
                        className="hover:bg-slate-50 dark:hover:bg-slate-950/60 cursor-pointer transition-colors"
                      >
                        <td className="py-3">
                          <p className="font-bold text-slate-800 dark:text-slate-200">
                            {inq.fullName}
                          </p>
                          <p className="text-[11px] text-slate-400">{inq.email}</p>
                        </td>
                        <td className="py-3">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              inq.type === 'free_trial'
                                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400'
                                : inq.type === 'contact'
                                ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400'
                                : 'bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400'
                            }`}
                          >
                            {inq.type === 'free_trial'
                              ? 'Free Trial'
                              : inq.type === 'contact'
                              ? 'Contact'
                              : 'Quote'}
                          </span>
                        </td>
                        <td className="py-3 font-medium text-slate-600 dark:text-slate-400 truncate max-w-[140px]">
                          {inq.service || 'General Inquiry'}
                        </td>
                        <td className="py-3">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              inq.status === 'completed'
                                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400'
                                : inq.status === 'in_progress'
                                ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400'
                                : inq.status === 'rejected'
                                ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400'
                                : 'bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400'
                            }`}
                          >
                            {inq.status === 'in_progress'
                              ? 'In Progress'
                              : inq.status.charAt(0).toUpperCase() + inq.status.slice(1)}
                          </span>
                        </td>
                        <td className="py-3 text-right text-slate-400 text-[11px] font-mono">
                          {formatTimeAgo(inq.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs text-slate-400 py-6 text-center">
                No recent inquiries received.
              </p>
            )}
          </div>
        </div>

        {/* Right Column: Quick Action Launcher & Recent Admin Activity */}
        <div className="space-y-6">
          {/* Quick Action Navigation Grid */}
          <div className="bg-white dark:bg-slate-900 p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              Quick actions
            </h3>
            <p className="text-xs text-slate-500">
              Jump directly to specific administrative modules
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => onNavigateTab('inquiries')}
                className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 hover:border-sky-500/40 text-left transition-all group"
              >
                <div className="p-2 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 w-fit mb-2 group-hover:scale-105 transition-transform">
                  <Inbox className="w-4 h-4" />
                </div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Inquiries
                </p>
                <p className="text-[10px] text-slate-400">Leads & Quotes</p>
              </button>

              <button
                onClick={() => onNavigateTab('homepage')}
                className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 hover:border-sky-500/40 text-left transition-all group"
              >
                <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 w-fit mb-2 group-hover:scale-105 transition-transform">
                  <Home className="w-4 h-4" />
                </div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Homepage
                </p>
                <p className="text-[10px] text-slate-400">Hero & Sections</p>
              </button>

              <button
                onClick={() => onNavigateTab('services')}
                className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 hover:border-sky-500/40 text-left transition-all group"
              >
                <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 w-fit mb-2 group-hover:scale-105 transition-transform">
                  <Layers className="w-4 h-4" />
                </div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Services
                </p>
                <p className="text-[10px] text-slate-400">Catalog & Prices</p>
              </button>

              <button
                onClick={() => onNavigateTab('projects')}
                className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 hover:border-sky-500/40 text-left transition-all group"
              >
                <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 w-fit mb-2 group-hover:scale-105 transition-transform">
                  <Briefcase className="w-4 h-4" />
                </div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Portfolio
                </p>
                <p className="text-[10px] text-slate-400">Showcase Works</p>
              </button>

              <button
                onClick={() => onNavigateTab('services')}
                className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 hover:border-sky-500/40 text-left transition-all group"
              >
                <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 w-fit mb-2 group-hover:scale-105 transition-transform">
                  <Tag className="w-4 h-4" />
                </div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Service Pricing
                </p>
                <p className="text-[10px] text-slate-400">Edit rates with Services</p>
              </button>

              <button
                onClick={() => onNavigateTab('gallery')}
                className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 hover:border-sky-500/40 text-left transition-all group"
              >
                <div className="p-2 rounded-xl bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400 w-fit mb-2 group-hover:scale-105 transition-transform">
                  <UploadCloud className="w-4 h-4" />
                </div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Image library
                </p>
                <p className="text-[10px] text-slate-400">Browse and manage images</p>
              </button>

              <button
                onClick={() => onNavigateTab('seo')}
                className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 hover:border-sky-500/40 text-left transition-all group"
              >
                <div className="p-2 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 w-fit mb-2 group-hover:scale-105 transition-transform">
                  <Globe className="w-4 h-4" />
                </div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Search & sharing
                </p>
                <p className="text-[10px] text-slate-400">Search result settings</p>
              </button>

              <button
                onClick={() => onNavigateTab('contact')}
                className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 hover:border-sky-500/40 text-left transition-all group"
              >
                <div className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 w-fit mb-2 group-hover:scale-105 transition-transform">
                  <PhoneCall className="w-4 h-4" />
                </div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Contact & Map
                </p>
                <p className="text-[10px] text-slate-400">Address & Social</p>
              </button>
            </div>
          </div>

          {/* Recent Admin Activity Feed */}
          <div className="bg-white dark:bg-slate-900 p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              Recent Activity Feed
            </h3>
            <p className="text-xs text-slate-500">
              Chronological log of submissions and workflow updates
            </p>

            {data?.recentActivities && data.recentActivities.length > 0 ? (
              <div className="space-y-3">
                {data.recentActivities.map((act) => (
                  <div
                    key={act.id}
                    className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800"
                  >
                    <span
                      className={`p-1.5 rounded-xl mt-0.5 shrink-0 ${
                        act.type === 'inquiry_created'
                          ? 'bg-sky-100 dark:bg-sky-950/80 text-sky-600 dark:text-sky-400'
                          : act.type === 'status_changed'
                          ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400'
                          : 'bg-amber-100 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {act.type === 'inquiry_created' ? (
                        <Inbox className="w-3.5 h-3.5" />
                      ) : act.type === 'status_changed' ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <FileText className="w-3.5 h-3.5" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-snug">
                        {act.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {act.detail}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1 font-mono">
                        {formatTimeAgo(act.time)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 py-6 text-center">
                No recent activity recorded.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
export default OverviewAnalyticsView;
