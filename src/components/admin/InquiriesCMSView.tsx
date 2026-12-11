'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Inbox,
  Search,
  RefreshCw,
  Clock,
  CheckCircle2,
  XCircle,
  User,
  Mail,
  Phone,
  Building,
  Layers,
  ExternalLink,
  MessageSquare,
  Trash2,
  Eye,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Send,
  X,
  FileSpreadsheet,
} from 'lucide-react';
import type {
  SerializedInquiry,
  InquiryStatus,
  InquiryType,
  InquiryStats,
} from '@/lib/inquiries';

interface InquiriesCMSViewProps {
  onShowToast: (message: string, type?: 'success' | 'error') => void;
}

export function InquiriesCMSView({ onShowToast }: InquiriesCMSViewProps) {
  const [inquiries, setInquiries] = useState<SerializedInquiry[]>([]);
  const [stats, setStats] = useState<InquiryStats>({
    total: 0,
    newCount: 0,
    inProgressCount: 0,
    completedCount: 0,
    rejectedCount: 0,
  });
  const [loading, setLoading] = useState(false);
  const fetchRequestId = useRef(0);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | InquiryType>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | InquiryStatus>('all');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | '7days' | '30days'>('all');

  // Pagination
  const [page, setPage] = useState(1);
  const [limit] = useState(15);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  // Modal / Detail Drawer
  const [selectedInquiry, setSelectedInquiry] = useState<SerializedInquiry | null>(null);
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);

  // Note form state
  const [newNoteText, setNewNoteText] = useState('');
  const [noteAuthor, setNoteAuthor] = useState('');
  const [submittingNote, setSubmittingNote] = useState(false);

  // Assignment edit state
  const [assigneeInput, setAssigneeInput] = useState('');
  const [updatingAssignee, setUpdatingAssignee] = useState(false);

  // Delete dialog
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Fetch inquiries from API
  const fetchInquiries = useCallback(async () => {
    const requestId = ++fetchRequestId.current;
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.set('search', searchQuery.trim());
      if (typeFilter !== 'all') params.set('type', typeFilter);
      if (statusFilter !== 'all') params.set('status', statusFilter);

      // Compute date filters
      if (dateFilter !== 'all') {
        const now = new Date();
        if (dateFilter === 'today') {
          const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          params.set('startDate', start.toISOString());
        } else if (dateFilter === '7days') {
          const start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          params.set('startDate', start.toISOString());
        } else if (dateFilter === '30days') {
          const start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          params.set('startDate', start.toISOString());
        }
      }

      params.set('page', String(page));
      params.set('limit', String(limit));

      const res = await fetch(`/api/admin/inquiries?${params.toString()}`, { cache: 'no-store' });
      const data = await res.json();

      if (requestId !== fetchRequestId.current) return;
      if (res.ok && data.success) {
        setInquiries(data.inquiries || []);
        if (data.stats) setStats(data.stats);
        if (data.pagination) {
          setTotalPages(data.pagination.totalPages || 1);
          setTotalRecords(data.pagination.total || 0);
        }

        // Keep selected inquiry in sync if open
        setSelectedInquiry((prev) => {
          if (!prev) return null;
          const refreshed = (data.inquiries || []).find(
            (i: SerializedInquiry) => i._id === prev._id
          );
          return refreshed || prev;
        });
      } else {
        onShowToast(data.error || 'Failed to fetch inquiries', 'error');
      }
    } catch {
      onShowToast('Network error loading inquiries', 'error');
    } finally {
      if (requestId === fetchRequestId.current) setLoading(false);
    }
  }, [searchQuery, typeFilter, statusFilter, dateFilter, page, limit, onShowToast]);

  // Initial and reactive fetch
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchInquiries();
  }, [fetchInquiries]);

  // Handle status update
  const handleUpdateStatus = async (id: string, newStatus: InquiryStatus) => {
    setUpdatingStatusId(id);
    try {
      const res = await fetch('/api/admin/inquiries', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: newStatus }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        onShowToast(`Inquiry status updated to ${newStatus.replace('_', ' ').toUpperCase()}`);
        setInquiries((prev) =>
          prev.map((i) => (i._id === id ? { ...i, status: newStatus, updatedAt: new Date().toISOString() } : i))
        );
        if (selectedInquiry && selectedInquiry._id === id) {
          setSelectedInquiry((prev) => (prev ? { ...prev, status: newStatus } : null));
        }
        // Refresh stats
        await fetchInquiries();
      } else {
        onShowToast(data.error || 'Failed to update status', 'error');
      }
    } catch {
      onShowToast('Network error updating status', 'error');
    } finally {
      setUpdatingStatusId(null);
    }
  };

  // Handle adding an internal note
  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInquiry || !newNoteText.trim()) return;

    setSubmittingNote(true);
    try {
      const res = await fetch('/api/admin/inquiries', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedInquiry._id,
          noteText: newNoteText.trim(),
          noteAuthor: noteAuthor.trim() || 'Admin Team',
        }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.inquiry) {
        onShowToast('Internal note saved successfully');
        setNewNoteText('');
        setSelectedInquiry(data.inquiry);
        setInquiries((prev) =>
          prev.map((i) => (i._id === data.inquiry._id ? data.inquiry : i))
        );
      } else {
        onShowToast(data.error || 'Failed to add note', 'error');
      }
    } catch {
      onShowToast('Network error saving note', 'error');
    } finally {
      setSubmittingNote(false);
    }
  };

  // Handle assigning team member
  const handleSaveAssignee = async () => {
    if (!selectedInquiry) return;
    setUpdatingAssignee(true);
    try {
      const res = await fetch('/api/admin/inquiries', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedInquiry._id,
          assignedTo: assigneeInput.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.inquiry) {
        onShowToast('Assigned team member updated');
        setSelectedInquiry(data.inquiry);
        setInquiries((prev) =>
          prev.map((i) => (i._id === data.inquiry._id ? data.inquiry : i))
        );
      } else {
        onShowToast(data.error || 'Failed to update assignee', 'error');
      }
    } catch {
      onShowToast('Network error updating assignee', 'error');
    } finally {
      setUpdatingAssignee(false);
    }
  };

  // Handle deleting inquiry record
  const handleDeleteInquiry = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/inquiries?id=${deleteId}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (res.ok && data.success) {
        onShowToast('Inquiry record deleted successfully');
        setInquiries((prev) => prev.filter((i) => i._id !== deleteId));
        if (selectedInquiry && selectedInquiry._id === deleteId) {
          setSelectedInquiry(null);
        }
        setDeleteId(null);
        await fetchInquiries();
      } else {
        onShowToast(data.error || 'Failed to delete inquiry', 'error');
      }
    } catch {
      onShowToast('Network error deleting inquiry', 'error');
    } finally {
      setDeleting(false);
    }
  };

  // CSV Export
  const handleExportCsv = () => {
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (typeFilter !== 'all') params.set('type', typeFilter);
    if (statusFilter !== 'all') params.set('status', statusFilter);
    params.set('export', 'csv');

    window.open(`/api/admin/inquiries?${params.toString()}`, '_blank');
    onShowToast('Downloading inquiries CSV export...');
  };

  const getStatusBadge = (status: InquiryStatus) => {
    switch (status) {
      case 'new':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-sky-100 dark:bg-sky-950/80 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse" />
            <span>New Lead</span>
          </span>
        );
      case 'in_progress':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
            <Clock className="w-3 h-3 text-amber-600" />
            <span>In Progress</span>
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            <span>Completed</span>
          </span>
        );
      case 'rejected':
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
            <XCircle className="w-3 h-3 text-rose-600" />
            <span>Rejected</span>
          </span>
        );
      default:
        return null;
    }
  };

  const getTypeBadge = (type: InquiryType) => {
    switch (type) {
      case 'free_trial':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
            <Sparkles className="w-3 h-3" />
            <span>Free Trial</span>
          </span>
        );
      case 'contact':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            <Mail className="w-3 h-3" />
            <span>Contact Form</span>
          </span>
        );
      case 'quote':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
            <Layers className="w-3 h-3" />
            <span>Quote Request</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header & Quick Statistics */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400">
              <Inbox className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Inquiries
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Review and update messages and quote requests from your website.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 transition-colors shadow-sm"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>Download list</span>
          </button>

          <button
            type="button"
            onClick={fetchInquiries}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-all shadow-md shadow-sky-600/20 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Metric Cards Bar */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4">
        <div
          onClick={() => setStatusFilter('all')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            statusFilter === 'all'
              ? 'bg-sky-50/50 dark:bg-sky-950/30 border-sky-300 dark:border-sky-800 shadow-sm'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
          }`}
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
            Total requests
          </span>
          <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1 block">
            {stats.total}
          </span>
        </div>

        <div
          onClick={() => setStatusFilter('new')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            statusFilter === 'new'
              ? 'bg-sky-50 dark:bg-sky-950/50 border-sky-400 dark:border-sky-700 shadow-sm'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
              New
            </span>
            {stats.newCount > 0 && (
              <span className="w-2 h-2 rounded-full bg-sky-500 animate-ping" />
            )}
          </div>
          <span className="text-xl sm:text-2xl font-black text-sky-600 dark:text-sky-400 mt-1 block">
            {stats.newCount}
          </span>
        </div>

        <div
          onClick={() => setStatusFilter('in_progress')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            statusFilter === 'in_progress'
              ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700 shadow-sm'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
          }`}
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 block">
            In Progress
          </span>
          <span className="text-xl sm:text-2xl font-black text-amber-600 dark:text-amber-400 mt-1 block">
            {stats.inProgressCount}
          </span>
        </div>

        <div
          onClick={() => setStatusFilter('completed')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            statusFilter === 'completed'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 shadow-sm'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
          }`}
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block">
            Completed
          </span>
          <span className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1 block">
            {stats.completedCount}
          </span>
        </div>

        <div
          onClick={() => setStatusFilter('rejected')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer col-span-2 sm:col-span-1 ${
            statusFilter === 'rejected'
              ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-700 shadow-sm'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
          }`}
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 block">
            Rejected
          </span>
          <span className="text-xl sm:text-2xl font-black text-rose-600 dark:text-rose-400 mt-1 block">
            {stats.rejectedCount}
          </span>
        </div>
      </div>

      {/* 2. Search & Filter Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          {/* Live Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search by name, email, phone or company"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 font-medium"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Type Filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-slate-400 whitespace-nowrap hidden lg:inline">
              Type:
            </span>
            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value as 'all' | InquiryType);
                setPage(1);
              }}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold focus:outline-none"
            >
              <option value="all">All Inquiry Types</option>
              <option value="quote">Quote Requests</option>
              <option value="free_trial">Free Trial Requests</option>
              <option value="contact">Contact Forms</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-slate-400 whitespace-nowrap hidden lg:inline">
              Status:
            </span>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as 'all' | InquiryStatus);
                setPage(1);
              }}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="new">New</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          {/* Date Filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-slate-400 whitespace-nowrap hidden lg:inline">
              Date:
            </span>
            <select
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value as 'all' | 'today' | '7days' | '30days');
                setPage(1);
              }}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold focus:outline-none"
            >
              <option value="all">All Time</option>
              <option value="today">Today</option>
              <option value="7days">Last 7 Days</option>
              <option value="30days">Last 30 Days</option>
            </select>
          </div>
        </div>
      </div>

      {/* 3. Inquiries Data Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        {loading && inquiries.length === 0 ? (
          <div className="py-20 text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-sky-600 mb-2" />
            <p className="text-xs text-slate-500 font-medium">Loading inquiries...</p>
          </div>
        ) : inquiries.length === 0 ? (
          <div className="py-20 text-center px-4">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-3 text-slate-400">
              <Inbox className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              No matching client inquiries found
            </h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
              Try adjusting your search keywords, clearing status filters, or selecting a broader submission date range.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-[720px] w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Client Details</th>
                  <th className="py-3 px-4">Type & Source</th>
                  <th className="py-3 px-4">Service & Scope</th>
                  <th className="py-3 px-4">Requests & delivery time</th>
                  <th className="py-3 px-4">Assigned To</th>
                  <th className="py-3 px-4">Dates</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                {inquiries.map((inq) => (
                  <tr
                    key={inq._id}
                    className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    {/* Client */}
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">
                        {inq.fullName}
                      </div>
                      <div className="text-slate-500 text-xs flex items-center gap-1 mt-0.5">
                        <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                        <a
                          href={`mailto:${inq.email}`}
                          className="hover:text-sky-600 transition-colors underline-offset-2"
                        >
                          {inq.email}
                        </a>
                      </div>
                      {inq.phone && (
                        <div className="text-slate-400 text-[11px] flex items-center gap-1 mt-0.5">
                          <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                          <a href={`tel:${inq.phone}`} className="hover:text-sky-600">
                            {inq.phone}
                          </a>
                        </div>
                      )}
                      {inq.company && (
                        <div className="text-sky-600 dark:text-sky-400 text-[11px] font-semibold mt-0.5 flex items-center gap-1">
                          <Building className="w-3 h-3 shrink-0" />
                          <span>{inq.company}</span>
                        </div>
                      )}
                    </td>

                    {/* Type & Source */}
                    <td className="py-3.5 px-4 space-y-1">
                      <div>{getTypeBadge(inq.type)}</div>
                      <span className="text-[10px] text-slate-400 block font-mono">
                        {inq.source || 'Website'}
                      </span>
                    </td>

                    {/* Service & Scope */}
                    <td className="py-3.5 px-4 max-w-[200px]">
                      <span className="font-bold text-slate-800 dark:text-slate-200 block truncate">
                        {inq.service}
                      </span>
                      {inq.instructions ? (
                        <p className="text-[11px] text-slate-400 line-clamp-2 mt-0.5 font-normal leading-relaxed">
                          {inq.instructions}
                        </p>
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">No instructions provided</span>
                      )}
                      {inq.attachments.length > 0 && (
                        <div className="mt-1 flex items-center gap-1 text-[11px] text-sky-600 font-bold">
                          <ExternalLink className="w-3 h-3" />
                          <span>{inq.attachments.length} asset link(s)</span>
                        </div>
                      )}
                    </td>

                    {/* Volume & Turnaround */}
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-slate-700 dark:text-slate-300 block">
                        {inq.imageCount || 'Standard'}
                      </span>
                      <span className="text-[11px] text-slate-400 block">
                        {inq.turnaroundTime || '24 Hours'}
                      </span>
                    </td>

                    {/* Assigned To */}
                    <td className="py-3.5 px-4">
                      {inq.assignedTo ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-bold text-slate-700 dark:text-slate-300">
                          <User className="w-3 h-3 text-sky-600" />
                          <span>{inq.assignedTo}</span>
                        </span>
                      ) : (
                        <span className="text-slate-400 text-xs italic">Unassigned</span>
                      )}
                      {inq.internalNotes.length > 0 && (
                        <div className="flex items-center gap-1 text-[10px] text-amber-600 dark:text-amber-400 font-bold mt-1">
                          <MessageSquare className="w-3 h-3" />
                          <span>{inq.internalNotes.length} note(s)</span>
                        </div>
                      )}
                    </td>

                    {/* Dates */}
                    <td className="py-3.5 px-4 text-slate-500 text-[11px]">
                      <div>
                        <span className="text-slate-400 text-[10px] block">Submitted:</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          {new Date(inq.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                      <div className="mt-1">
                        <span className="text-slate-400 text-[10px] block">Updated:</span>
                        <span>
                          {new Date(inq.updatedAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4">
                      <div className="space-y-1.5">
                        {getStatusBadge(inq.status)}
                        <select
                          value={inq.status}
                          disabled={updatingStatusId === inq._id}
                          onChange={(e) =>
                            handleUpdateStatus(inq._id, e.target.value as InquiryStatus)
                          }
                          aria-label={`Update status for ${inq.fullName}`}
                          className="block text-[11px] font-bold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 focus:outline-none cursor-pointer"
                        >
                          <option value="new">Mark New</option>
                          <option value="in_progress">Mark In Progress</option>
                          <option value="completed">Mark Completed</option>
                          <option value="rejected">Mark Rejected</option>
                        </select>
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedInquiry(inq);
                            setAssigneeInput(inq.assignedTo || '');
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/60 hover:bg-sky-100 text-sky-700 dark:text-sky-300 text-xs font-bold transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Details & Notes</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeleteId(inq._id)}
                          className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                          title="Delete Record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 4. Pagination Bar */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="text-slate-500">
            Showing <span className="font-bold text-slate-900 dark:text-white">{inquiries.length}</span> of{' '}
            <span className="font-bold text-slate-900 dark:text-white">{totalRecords}</span> inquiries
            (Page {page} of {totalPages})
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-bold disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-bold disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* INQUIRY DETAILS & INTERNAL NOTES MODAL */}
      {/* ================================================================= */}
      {selectedInquiry && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-hidden p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full p-4 sm:p-6 shadow-2xl space-y-6 max-h-[calc(100dvh-2rem)] overflow-y-auto no-scrollbar">
            {/* Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-mono text-slate-400">
                    ID: {selectedInquiry._id.slice(-8)}
                  </span>
                  {getTypeBadge(selectedInquiry.type)}
                  {getStatusBadge(selectedInquiry.status)}
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                  {selectedInquiry.fullName}
                </h3>
                <p className="text-xs text-slate-500">
                  Submitted on{' '}
                  {new Date(selectedInquiry.createdAt).toLocaleString('en-US', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}{' '}
                  via {selectedInquiry.source}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedInquiry(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Client Info Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
              <div>
                <span className="text-slate-400 uppercase text-[10px] font-bold block mb-0.5">
                  Email Address
                </span>
                <a
                  href={`mailto:${selectedInquiry.email}`}
                  className="font-bold text-sky-600 hover:underline flex items-center gap-1.5"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>{selectedInquiry.email}</span>
                </a>
              </div>

              <div>
                <span className="text-slate-400 uppercase text-[10px] font-bold block mb-0.5">
                  Phone Number
                </span>
                {selectedInquiry.phone ? (
                  <a
                    href={`tel:${selectedInquiry.phone}`}
                    className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5"
                  >
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>{selectedInquiry.phone}</span>
                  </a>
                ) : (
                  <span className="text-slate-400 italic">Not provided</span>
                )}
              </div>

              <div>
                <span className="text-slate-400 uppercase text-[10px] font-bold block mb-0.5">
                  Company / Organization
                </span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {selectedInquiry.company || 'Individual Client'}
                </span>
              </div>

              <div>
                <span className="text-slate-400 uppercase text-[10px] font-bold block mb-0.5">
                  Requested Service
                </span>
                <span className="font-bold text-sky-600 dark:text-sky-400">
                  {selectedInquiry.service}
                </span>
              </div>

              <div>
                <span className="text-slate-400 uppercase text-[10px] font-bold block mb-0.5">
                  Image Volume / Count
                </span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {selectedInquiry.imageCount}
                </span>
              </div>

              <div>
                <span className="text-slate-400 uppercase text-[10px] font-bold block mb-0.5">
                  Expected delivery
                </span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {selectedInquiry.turnaroundTime}
                </span>
              </div>
            </div>

            {/* Project Instructions / Requirements */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block">
                Project Instructions & Client Brief
              </label>
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line font-mono">
                {selectedInquiry.instructions || 'No detailed instructions provided.'}
              </div>
            </div>

            {/* Attachments & Asset Links */}
            {selectedInquiry.attachments.length > 0 && (
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block">
                  Client Asset Links & Cloud Storage
                </label>
                <div className="space-y-2">
                  {selectedInquiry.attachments.map((url, idx) => (
                    <a
                      key={idx}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between p-3 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 text-xs font-bold text-sky-700 dark:text-sky-300 hover:bg-sky-100 transition-colors"
                    >
                      <span className="truncate pr-2 font-mono">{url}</span>
                      <ExternalLink className="w-4 h-4 shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Assignee Manager */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block">
                Assigned Team Member / Admin
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={assigneeInput}
                  onChange={(e) => setAssigneeInput(e.target.value)}
                  placeholder="e.g. Alex, Sales team"
                  className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium"
                />
                <button
                  type="button"
                  onClick={handleSaveAssignee}
                  disabled={updatingAssignee}
                  className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs shadow-sm transition-colors disabled:opacity-50 shrink-0"
                >
                  {updatingAssignee ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Assign'}
                </button>
              </div>
            </div>

            {/* Internal Notes History & Form */}
            <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-sky-600" />
                  <span>Internal Admin Notes ({selectedInquiry.internalNotes.length})</span>
                </label>
              </div>

              {/* Notes timeline */}
              <div className="space-y-2 max-h-48 overflow-y-auto no-scrollbar">
                {selectedInquiry.internalNotes.length === 0 ? (
                  <p className="text-xs text-slate-400 italic p-3 text-center bg-slate-50 dark:bg-slate-950 rounded-xl">
                    No internal notes logged yet. Use the form below to record team updates.
                  </p>
                ) : (
                  selectedInquiry.internalNotes.map((note) => (
                    <div
                      key={note.id}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between text-[10px] text-slate-400">
                        <span className="font-bold text-slate-700 dark:text-slate-300">
                          {note.author}
                        </span>
                        <span>
                          {new Date(note.createdAt).toLocaleString('en-US', {
                            dateStyle: 'short',
                            timeStyle: 'short',
                          })}
                        </span>
                      </div>
                      <p className="text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
                        {note.text}
                      </p>
                    </div>
                  ))
                )}
              </div>

              {/* Add Note Input */}
              <form onSubmit={handleAddNote} className="space-y-2 pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={noteAuthor}
                    onChange={(e) => setNoteAuthor(e.target.value)}
                    placeholder="Your name"
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium"
                  />
                  <input
                    type="text"
                    value={newNoteText}
                    onChange={(e) => setNewNoteText(e.target.value)}
                    placeholder="Write a note for your team"
                    className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={submittingNote || !newNoteText.trim()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-all shadow-sm disabled:opacity-50"
                  >
                    {submittingNote ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Send className="w-3.5 h-3.5" />
                    )}
                    <span>Add Note</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setDeleteId(selectedInquiry._id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-bold transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Lead</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedInquiry(null)}
                className="px-5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs font-bold transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* DELETE CONFIRMATION DIALOG */}
      {/* ================================================================= */}
      {deleteId && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-hidden p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-sm w-full p-6 shadow-2xl text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white">
                Delete Client Inquiry?
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                Are you sure you want to permanently delete this inquiry record? This action cannot be undone.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-600 dark:text-slate-400"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteInquiry}
                disabled={deleting}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md shadow-rose-600/20"
              >
                {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Yes, Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
