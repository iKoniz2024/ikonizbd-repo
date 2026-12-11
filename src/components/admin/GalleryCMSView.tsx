'use client';

import React, { useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import {
  Check,
  Copy,
  Eye,
  Image as ImageIcon,
  Loader2,
  Pencil,
  Search,
  Save,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import type { MediaFileDetails, MediaFileMeta } from '@/lib/media';
import { PageGalleryManager } from '@/components/admin/PageGalleryManager';

interface GalleryCMSViewProps {
  files: MediaFileMeta[];
  loading: boolean;
  uploading: boolean;
  onUpload: (files: FileList | File[]) => Promise<MediaFileMeta[] | undefined>;
  onUpdate: (file: MediaFileMeta, details: MediaFileDetails) => Promise<boolean>;
  onReplace: (file: MediaFileMeta, replacement: File) => void;
  onDelete: (file: MediaFileMeta) => void;
  onCopy: (url: string) => void;
}

function formatBytes(bytes: number): string {
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const unitIndex = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / Math.pow(1024, unitIndex)).toFixed(1)} ${units[unitIndex]}`;
}

export function GalleryCMSView({
  files,
  loading,
  uploading,
  onUpload,
  onUpdate,
  onReplace,
  onDelete,
  onCopy,
}: GalleryCMSViewProps) {
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const [activeSection, setActiveSection] = useState<'library' | 'pages'>('library');
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [editingFile, setEditingFile] = useState<MediaFileMeta | null>(null);
  const [viewingFile, setViewingFile] = useState<MediaFileMeta | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [tags, setTags] = useState('');
  const [savingDetails, setSavingDetails] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState('');

  const categories = useMemo(
    () => Array.from(new Set(files.map((file) => file.category).filter(Boolean))).sort(),
    [files]
  );
  const filteredFiles = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return files.filter((file) => {
      if (categoryFilter !== 'all' && file.category !== categoryFilter) return false;
      if (!normalizedQuery) return true;
      return [
        file.filename,
        file.title,
        file.description,
        file.category,
        ...file.tags,
      ].some((value) => value.toLowerCase().includes(normalizedQuery));
    });
  }, [categoryFilter, files, query]);

  const openDetails = (file: MediaFileMeta) => {
    setEditingFile(file);
    setTitle(file.title);
    setDescription(file.description);
    setCategory(file.category);
    setTags(file.tags.join(', '));
  };

  const saveDetails = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingFile || !title.trim()) return;

    setSavingDetails(true);
    const details: MediaFileDetails = {
      title: title.trim(),
      description: description.trim(),
      category: category.trim() || 'Uncategorized',
      tags: Array.from(new Set(tags.split(',').map((tag) => tag.trim()).filter(Boolean))),
    };
    const saved = await onUpdate(editingFile, details);
    setSavingDetails(false);
    if (saved) setEditingFile(null);
  };

  const copyUrl = async (url: string) => {
    await onCopy(url);
    setCopiedUrl(url);
    window.setTimeout(() => setCopiedUrl(''), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 rounded-2xl bg-slate-100 p-1.5 dark:bg-slate-900">
        <button
          type="button"
          onClick={() => setActiveSection('library')}
          className={`min-h-11 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${activeSection === 'library' ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}
        >
          Central Gallery
        </button>
        <button
          type="button"
          onClick={() => setActiveSection('pages')}
          className={`min-h-11 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${activeSection === 'pages' ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}
        >
          Page Galleries
        </button>
      </div>

      {activeSection === 'pages' ? <PageGalleryManager files={files} /> : (
      <>
      <section className="rounded-2xl sm:rounded-3xl border border-slate-200 bg-white p-3.5 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
              <ImageIcon className="h-5 w-5 text-sky-600" />
              Image Library
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Upload images once and use them anywhere on your website.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span>{files.length} images</span>
            <span aria-hidden="true">·</span>
            <span>{categories.length} categories</span>
          </div>
        </div>

        <input
          ref={uploadInputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif"
          onChange={(event) => {
            if (event.target.files?.length) void onUpload(event.target.files);
            event.target.value = '';
          }}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => uploadInputRef.current?.click()}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            if (event.dataTransfer.files.length) void onUpload(event.dataTransfer.files);
          }}
          disabled={uploading}
          className="mt-5 flex w-full flex-col items-center rounded-2xl border-2 border-dashed border-sky-300 bg-sky-50/50 p-7 text-center transition-colors hover:border-sky-500 hover:bg-sky-50 disabled:opacity-60 dark:border-sky-900/60 dark:bg-sky-950/20 dark:hover:bg-sky-950/40"
        >
          {uploading ? (
            <Loader2 className="mb-2 h-7 w-7 animate-spin text-sky-600" />
          ) : (
            <UploadCloud className="mb-2 h-7 w-7 text-sky-600" />
          )}
          <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
            {uploading ? 'Uploading images...' : 'Upload images or drop files here'}
          </span>
          <span className="mt-1 text-xs text-slate-500">
            JPG, PNG, WebP or AVIF · Up to 15MB per image
          </span>
        </button>
      </section>

      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by title, description or category"
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-xs outline-none focus:ring-2 focus:ring-sky-500 dark:border-slate-800 dark:bg-slate-900"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:ring-2 focus:ring-sky-500 dark:border-slate-800 dark:bg-slate-900"
            aria-label="Filter images by category"
          >
            <option value="all">All categories</option>
            {categories.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 rounded-2xl bg-white p-12 text-sm text-slate-400 dark:bg-slate-900">
            <Loader2 className="h-5 w-5 animate-spin text-sky-600" />
            Loading images...
          </div>
        ) : filteredFiles.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
            <ImageIcon className="mx-auto mb-3 h-10 w-10 text-slate-300 dark:text-slate-700" />
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              {files.length ? 'No images match these filters.' : 'No images in the Gallery yet.'}
            </p>
            {!files.length && <p className="mt-1 text-xs text-slate-400">Upload images above to add them to the shared library.</p>}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredFiles.map((file) => {
              const usages = file.usage || [];
              return (
                <article
                  key={file._id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                  <button
                    type="button"
                    onClick={() => setViewingFile(file)}
                    aria-label={`View ${file.title}`}
                    className="group relative block aspect-[4/3] w-full bg-slate-100 text-left dark:bg-slate-800"
                  >
                    <Image
                      src={file.url}
                      alt={file.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover"
                    />
                    <span className="absolute left-2 top-2 rounded-full bg-slate-950/75 px-2 py-1 text-[10px] font-semibold text-white">
                      {file.category}
                    </span>
                    <span className="absolute inset-0 flex items-center justify-center bg-slate-950/0 text-xs font-bold text-white opacity-0 transition group-hover:bg-slate-950/35 group-hover:opacity-100 group-focus-visible:bg-slate-950/35 group-focus-visible:opacity-100">
                      <Eye className="mr-1.5 h-4 w-4" /> View image
                    </span>
                  </button>

                  <div className="space-y-3 p-3">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-slate-900 dark:text-white" title={file.title}>
                        {file.title}
                      </h3>
                      <p className="mt-0.5 truncate text-[11px] text-slate-400" title={file.filename}>
                        {file.filename} · {formatBytes(file.size)}
                      </p>
                      {file.description && (
                        <p className="mt-2 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                          {file.description}
                        </p>
                      )}
                      {file.tags.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {file.tags.map((tag) => (
                            <span key={tag} className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-950">
                      <p className={`text-[11px] font-bold ${usages.length ? 'text-amber-700 dark:text-amber-300' : 'text-emerald-700 dark:text-emerald-300'}`}>
                        {usages.length ? `Used in ${usages.length} location${usages.length === 1 ? '' : 's'}` : 'Not currently in use'}
                      </p>
                      {usages.length > 0 && (
                        <ul className="mt-1 space-y-1">
                          {usages.slice(0, 3).map((usage, index) => (
                            <li key={`${usage.collection}-${usage.documentId}-${usage.fieldPath}-${index}`} className="truncate text-[10px] text-slate-500" title={`${usage.label} · ${usage.fieldPath}`}>
                              {usage.label} · {usage.fieldPath}
                            </li>
                          ))}
                          {usages.length > 3 && (
                            <li className="text-[10px] text-slate-400">and {usages.length - 3} more</li>
                          )}
                        </ul>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button type="button" onClick={() => openDetails(file)} className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 px-2 py-2 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">
                        <Pencil className="h-3 w-3" /> Edit details
                      </button>
                      <button type="button" onClick={() => void copyUrl(file.url)} className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 px-2 py-2 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">
                        {copiedUrl === file.url ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                        {copiedUrl === file.url ? 'Copied' : 'Copy URL'}
                      </button>
                      <label className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-sky-200 px-2 py-2 text-[11px] font-semibold text-sky-700 hover:bg-sky-50 dark:border-sky-900 dark:text-sky-300 dark:hover:bg-sky-950/40">
                        Replace image
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif"
                          className="hidden"
                          onChange={(event) => {
                            const replacement = event.target.files?.[0];
                            if (replacement) onReplace(file, replacement);
                            event.target.value = '';
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => onDelete(file)}
                        title={usages.length ? 'This image is in use. Review it before deleting.' : 'Delete image'}
                        className="inline-flex items-center justify-center gap-1 rounded-lg border border-rose-200 px-2 py-2 text-[11px] font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-300 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-3 w-3" /> Delete
                      </button>
                    </div>

                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {viewingFile && (
        <div className="fixed inset-0 z-[75] flex items-center justify-center overflow-hidden bg-slate-950/80 p-3 sm:p-4 backdrop-blur-sm">
          <div className="max-h-[calc(100dvh-2rem)] w-full max-w-4xl space-y-4 overflow-y-auto no-scrollbar rounded-3xl border border-slate-200 bg-white p-4 shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h3 className="truncate text-lg font-bold text-slate-900 dark:text-white">{viewingFile.title}</h3>
                <p className="mt-1 truncate text-xs text-slate-500">{viewingFile.filename} · {formatBytes(viewingFile.size)}</p>
              </div>
              <button
                type="button"
                onClick={() => setViewingFile(null)}
                aria-label="Close image preview"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex max-h-[65vh] items-center justify-center overflow-hidden rounded-xl bg-slate-100 p-2 dark:bg-slate-950">
              <Image
                src={viewingFile.url}
                alt={viewingFile.title}
                width={viewingFile.width || 1600}
                height={viewingFile.height || 1200}
                unoptimized
                className="max-h-[62vh] w-auto max-w-full object-contain"
              />
            </div>
            {viewingFile.description && (
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{viewingFile.description}</p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {viewingFile.category}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => void copyUrl(viewingFile.url)}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold dark:border-slate-700"
                >
                  Copy URL
                </button>
                <button
                  type="button"
                  onClick={() => {
                    openDetails(viewingFile);
                    setViewingFile(null);
                  }}
                  className="rounded-xl bg-sky-600 px-3 py-2 text-xs font-bold text-white hover:bg-sky-700"
                >
                  Edit details
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {editingFile && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-hidden bg-slate-950/70 p-3 sm:p-4 backdrop-blur-sm">
          <form onSubmit={saveDetails} className="max-h-[calc(100dvh-2rem)] w-full max-w-lg space-y-4 overflow-y-auto no-scrollbar rounded-3xl border border-slate-200 bg-white p-4 shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Edit Image Details</h3>
              <button type="button" onClick={() => setEditingFile(null)} aria-label="Close image details" className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500">Image title is required. Other fields are optional.</p>
            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Image title *
                <input required maxLength={160} value={title} onChange={(event) => setTitle(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 font-normal dark:border-slate-700 dark:bg-slate-800" />
              </label>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Description (optional)
                <textarea maxLength={1200} rows={3} value={description} onChange={(event) => setDescription(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 font-normal dark:border-slate-700 dark:bg-slate-800" />
              </label>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Category (optional)
                <input list="gallery-categories" maxLength={80} value={category} onChange={(event) => setCategory(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 font-normal dark:border-slate-700 dark:bg-slate-800" />
                <datalist id="gallery-categories">
                  {categories.map((item) => <option key={item} value={item} />)}
                </datalist>
              </label>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Tags (optional, separate with commas)
                <input value={tags} onChange={(event) => setTags(event.target.value)} placeholder="retouching, portrait, campaign" className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 font-normal dark:border-slate-700 dark:bg-slate-800" />
              </label>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
              <button type="button" onClick={() => setEditingFile(null)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold dark:border-slate-700">
                Cancel
              </button>
              <button type="submit" disabled={savingDetails || !title.trim()} className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white disabled:opacity-50">
                {savingDetails ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                Save details
              </button>
            </div>
          </form>
        </div>
      )}
      </>
      )}
    </div>
  );
}
