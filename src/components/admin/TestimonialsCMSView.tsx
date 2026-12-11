/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState } from 'react';
import {
  Star,
  Plus,
  Search,
  RefreshCw,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Sparkles,
  Loader2,
  X,
  Image as ImageIcon,
  Building2,
  ChevronLeft,
  ChevronRight,
  Quote,
} from 'lucide-react';
import { SerializedTestimonial } from '@/lib/testimonials';

interface TestimonialsCMSViewProps {
  testimonials: SerializedTestimonial[];
  total: number;
  page: number;
  totalPages: number;
  loading: boolean;
  search: string;
  setSearch: (s: string) => void;
  statusFilter: 'all' | 'active' | 'inactive';
  setStatusFilter: (s: 'all' | 'active' | 'inactive') => void;
  featuredFilter: 'all' | 'featured' | 'standard';
  setFeaturedFilter: (f: 'all' | 'featured' | 'standard') => void;
  ratingFilter: string;
  setRatingFilter: (r: string) => void;
  onPageChange: (p: number) => void;
  onRefresh: () => void;
  onSave: (testimonial: Partial<SerializedTestimonial>, id?: string) => Promise<boolean>;
  onDelete: (id: string) => Promise<boolean>;
  onToggleActive: (t: SerializedTestimonial) => Promise<void>;
  onToggleFeatured: (t: SerializedTestimonial) => Promise<void>;
  onOpenMediaPicker: (target: 'avatar' | 'logo', onSelect: (url: string) => void) => void;
}

export default function TestimonialsCMSView({
  testimonials,
  total,
  page,
  totalPages,
  loading,
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  featuredFilter,
  setFeaturedFilter,
  ratingFilter,
  setRatingFilter,
  onPageChange,
  onRefresh,
  onSave,
  onDelete,
  onToggleActive,
  onToggleFeatured,
  onOpenMediaPicker,
}: TestimonialsCMSViewProps) {
  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SerializedTestimonial | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SerializedTestimonial | null>(null);

  // Form state
  const [form, setForm] = useState({
    clientName: '',
    designation: '',
    companyName: '',
    avatar: '',
    companyLogo: '',
    quote: '',
    rating: 5,
    isFeatured: true,
    isActive: true,
    order: 1,
  });

  const handleOpenAdd = () => {
    setEditingItem(null);
    setForm({
      clientName: '',
      designation: '',
      companyName: '',
      avatar: '',
      companyLogo: '',
      quote: '',
      rating: 5,
      isFeatured: true,
      isActive: true,
      order: total + 1,
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (item: SerializedTestimonial) => {
    setEditingItem(item);
    setForm({
      clientName: item.clientName,
      designation: item.designation,
      companyName: item.companyName,
      avatar: item.avatar,
      companyLogo: item.companyLogo || '',
      quote: item.quote,
      rating: item.rating,
      isFeatured: item.isFeatured,
      isActive: item.isActive,
      order: item.order,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const success = await onSave(form, editingItem?._id);
      if (success) {
        setModalOpen(false);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
            <span>Testimonials</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Add and manage customer reviews.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onRefresh}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow-md shadow-sky-600/20 transition-all hover:scale-105"
          >
            <Plus className="w-4 h-4" />
            <span>Add Testimonial</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by name or company"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs focus:ring-2 focus:ring-sky-500"
            />
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-slate-500 shrink-0">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>
          </div>

          {/* Featured Filter */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-slate-500 shrink-0">Featured:</span>
            <select
              value={featuredFilter}
              onChange={(e) => setFeaturedFilter(e.target.value as 'all' | 'featured' | 'standard')}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold"
            >
              <option value="all">All Reviews</option>
              <option value="featured">Featured Only</option>
              <option value="standard">Standard Only</option>
            </select>
          </div>

          {/* Rating Filter */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-slate-500 shrink-0">Rating:</span>
            <select
              value={ratingFilter}
              onChange={(e) => setRatingFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold"
            >
              <option value="all">All Ratings</option>
              <option value="5">5 Stars ★★★★★</option>
              <option value="4">4 Stars ★★★★☆</option>
              <option value="3">3 Stars ★★★☆☆</option>
              <option value="2">2 Stars ★★☆☆☆</option>
              <option value="1">1 Star ★☆☆☆☆</option>
            </select>
          </div>
        </div>
      </div>

      {/* Testimonials List / Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        {loading && testimonials.length === 0 ? (
          <div className="p-16 flex items-center justify-center gap-3 text-sm text-slate-500">
            <Loader2 className="w-5 h-5 animate-spin text-sky-600" />
            <span>Loading reviews from database...</span>
          </div>
        ) : testimonials.length === 0 ? (
          <div className="p-16 text-center">
            <Quote className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">No Testimonials Found</h3>
            <p className="text-xs text-slate-500 mt-1">
              {search || statusFilter !== 'all' || featuredFilter !== 'all'
                ? 'Try adjusting your filters or search terms.'
                : 'Click "Add Testimonial" to create your first client review.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-[720px] w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-850/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase tracking-wider text-[10px] font-bold">
                  <th className="py-3 px-4 w-12 text-center">Order</th>
                  <th className="py-3 px-4">Client & Company</th>
                  <th className="py-3 px-4">Review Content</th>
                  <th className="py-3 px-4 w-28 text-center">Rating</th>
                  <th className="py-3 px-4 w-28 text-center">Featured</th>
                  <th className="py-3 px-4 w-28 text-center">Status</th>
                  <th className="py-3 px-4 w-24 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {testimonials.map((t) => (
                  <tr
                    key={t._id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-850/40 transition-colors"
                  >
                    {/* Order */}
                    <td className="py-4 px-4 text-center font-bold text-slate-500">
                      {t.order}
                    </td>

                    {/* Client & Company */}
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        {t.avatar ? (
                          <img
                            src={t.avatar}
                            alt={t.clientName}
                            className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 font-bold text-xs flex items-center justify-center border border-slate-200 dark:border-slate-700 shrink-0">
                            {(t.clientName || '?').slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <h4 className="font-bold text-slate-900 dark:text-white truncate">
                            {t.clientName}
                          </h4>
                          <p className="text-[11px] text-slate-500 truncate">{t.designation}</p>
                          {t.companyName && (
                            <p className="text-[11px] font-medium text-sky-600 dark:text-sky-400 truncate">
                              {t.companyName}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Review Quote */}
                    <td className="py-4 px-4 max-w-md">
                      <p className="text-slate-700 dark:text-slate-300 line-clamp-2 leading-relaxed italic">
                        &ldquo;{t.quote}&rdquo;
                      </p>
                      {t.companyLogo && (
                        <div className="mt-1.5 flex items-center gap-1.5">
                          <span className="text-[10px] text-slate-400 uppercase font-semibold">Logo:</span>
                          <img
                            src={t.companyLogo}
                            alt="Logo"
                            className="h-4 max-w-[60px] object-contain opacity-70"
                          />
                        </div>
                      )}
                    </td>

                    {/* Rating */}
                    <td className="py-4 px-4 text-center">
                      <div className="inline-flex items-center gap-0.5 text-amber-400">
                        {[...Array(t.rating || 5)].map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                        ))}
                      </div>
                    </td>

                    {/* Featured Status Toggle */}
                    <td className="py-4 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => onToggleFeatured(t)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors ${
                          t.isFeatured
                            ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-slate-600'
                        }`}
                        title="Toggle Featured on Homepage"
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>{t.isFeatured ? 'Featured' : 'Standard'}</span>
                      </button>
                    </td>

                    {/* Active Status Toggle */}
                    <td className="py-4 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => onToggleActive(t)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors ${
                          t.isActive
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                            : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                        }`}
                      >
                        {t.isActive ? (
                          <>
                            <Eye className="w-3 h-3" />
                            <span>Active</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3 h-3" />
                            <span>Draft</span>
                          </>
                        )}
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(t)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-sky-600 hover:bg-sky-50 dark:hover:bg-sky-950/40 transition-colors"
                          title="Edit Testimonial"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(t)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                          title="Delete Testimonial"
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

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-500">
              Showing page <strong className="text-slate-900 dark:text-white">{page}</strong> of{' '}
              <strong className="text-slate-900 dark:text-white">{totalPages}</strong> ({total} total reviews)
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => onPageChange(page - 1)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>

              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => onPageChange(i + 1)}
                  className={`w-8 h-8 rounded-xl font-bold transition-colors ${
                    page === i + 1
                      ? 'bg-sky-600 text-white shadow-sm'
                      : 'border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {i + 1}
                </button>
              ))}

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => onPageChange(page + 1)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* MODAL: ADD / EDIT TESTIMONIAL */}
      {/* ========================================================= */}
      {modalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-hidden p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-2xl w-full max-h-[calc(100dvh-2rem)] overflow-y-auto no-scrollbar p-4 space-y-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                <span>{editingItem ? 'Edit Testimonial' : 'Add Testimonial'}</span>
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-xs text-slate-500">Fields marked * are required. Other fields are optional.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Client Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.clientName}
                    onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                    placeholder="e.g. Elena Rostova"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Job title (optional)
                  </label>
                  <input
                    type="text"
                    value={form.designation}
                    onChange={(e) => setForm({ ...form, designation: e.target.value })}
                    placeholder="e.g. Creative Director"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Company (optional)
                </label>
                <input
                  type="text"
                  value={form.companyName}
                  onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                  placeholder="e.g. Nordic Apparel House, Stockholm"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs focus:ring-2 focus:ring-sky-500"
                />
              </div>

              {/* Profile Photo / Avatar */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Profile photo (optional)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={form.avatar}
                    onChange={(e) => setForm({ ...form, avatar: e.target.value })}
                    placeholder="Paste an image link or choose an image"
                    className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-mono"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onOpenMediaPicker('avatar', (url) => setForm((prev) => ({ ...prev, avatar: url })))
                    }
                    className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Choose image</span>
                  </button>
                </div>
                {form.avatar && (
                  <div className="mt-2 flex items-center gap-3">
                    <img
                      src={form.avatar}
                      alt="Avatar Preview"
                      className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                    />
                    <span className="text-[11px] text-slate-400">Photo Preview</span>
                    <button
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, avatar: '' }))}
                      className="text-[11px] font-semibold text-rose-600 hover:text-rose-700"
                    >
                      Remove photo
                    </button>
                  </div>
                )}
              </div>

              {/* Company Logo */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Company logo (optional)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={form.companyLogo}
                    onChange={(e) => setForm({ ...form, companyLogo: e.target.value })}
                    placeholder="Paste an image link or choose an image"
                    className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-mono"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onOpenMediaPicker('logo', (url) =>
                        setForm((prev) => ({ ...prev, companyLogo: url }))
                      )
                    }
                    className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    <span>Choose image</span>
                  </button>
                </div>
                {form.companyLogo && (
                  <div className="mt-2 flex items-center gap-3">
                    <img
                      src={form.companyLogo}
                      alt="Logo Preview"
                      className="h-6 max-w-[100px] object-contain border border-slate-200 dark:border-slate-700 p-1 rounded"
                    />
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, companyLogo: '' })}
                      className="text-[11px] text-red-500 hover:underline"
                    >
                      Remove Logo
                    </button>
                  </div>
                )}
              </div>

              {/* Rating & Display Order */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Rating (optional)
                  </label>
                  <div className="flex items-center gap-2 pt-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setForm({ ...form, rating: star })}
                        className="p-1 hover:scale-110 transition-transform"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            star <= form.rating
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-slate-300 dark:text-slate-700'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300 ml-2">
                      {form.rating} / 5 Stars
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Display order (optional)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={form.order}
                    onChange={(e) => setForm({ ...form, order: parseInt(e.target.value, 10) || 1 })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-bold"
                  />
                </div>
              </div>

              {/* Review Quote */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Customer review *
                </label>
                <textarea
                  rows={4}
                  required
                  value={form.quote}
                  onChange={(e) => setForm({ ...form, quote: e.target.value })}
                  placeholder="Enter the customer's review"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs leading-relaxed focus:ring-2 focus:ring-sky-500"
                />
              </div>

              {/* Toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <label className="flex items-center gap-2 cursor-pointer p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                    className="w-4 h-4 rounded text-sky-600 focus:ring-sky-500 border-slate-300"
                  />
                  <div>
                    <span className="text-xs font-bold block text-slate-900 dark:text-white">
                      Show on homepage
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Display this review on the homepage
                    </span>
                  </div>
                </label>

                <label className="flex items-center gap-2 cursor-pointer p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                    className="w-4 h-4 rounded text-sky-600 focus:ring-sky-500 border-slate-300"
                  />
                  <div>
                    <span className="text-xs font-bold block text-slate-900 dark:text-white">
                      Show on website
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Make this review visible to visitors
                    </span>
                  </div>
                </label>
              </div>

              {/* Form Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow-md shadow-sky-600/20 flex items-center gap-2 disabled:opacity-50"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingItem ? 'Update Testimonial' : 'Create Testimonial'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* DELETE CONFIRMATION DIALOG */}
      {/* ========================================================= */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-hidden p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl max-w-sm w-full p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-950/60 text-red-600 mx-auto flex items-center justify-center">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                Delete Testimonial?
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                Are you sure you want to delete the review by{' '}
                <strong className="text-slate-800 dark:text-slate-200">
                  {deleteTarget.clientName}
                </strong>
                ? This action cannot be undone.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const id = deleteTarget._id;
                  setDeleteTarget(null);
                  await onDelete(id);
                }}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-md shadow-red-600/20"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
