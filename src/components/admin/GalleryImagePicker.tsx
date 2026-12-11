'use client';

import React, { useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import {
  Image as ImageIcon,
  Loader2,
  Search,
  UploadCloud,
  X,
} from 'lucide-react';
import type { MediaFileMeta } from '@/lib/media';

interface GalleryImagePickerProps {
  title: string;
  files: MediaFileMeta[];
  loading: boolean;
  uploading: boolean;
  multiple?: boolean;
  onSelect: (url: string) => void;
  onUpload: (files: FileList | File[]) => Promise<MediaFileMeta[] | undefined>;
  onClose: () => void;
}

export function GalleryImagePicker({
  title,
  files,
  loading,
  uploading,
  multiple = false,
  onSelect,
  onUpload,
  onClose,
}: GalleryImagePickerProps) {
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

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

  const handleUpload = async (selectedFiles: FileList | null) => {
    if (!selectedFiles?.length) return;
    const uploaded = await onUpload(selectedFiles);
    if (uploaded?.length && !multiple) onSelect(uploaded[0].url);
    if (uploadInputRef.current) uploadInputRef.current.value = '';
  };

  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center overflow-hidden bg-slate-950/75 p-3 sm:p-4 backdrop-blur-sm">
      <div className="relative max-h-[calc(100dvh-2rem)] w-full max-w-4xl space-y-5 overflow-y-auto no-scrollbar rounded-3xl border border-slate-200 bg-white p-4 shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:p-6 lg:p-8">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
          <div>
            <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
              <ImageIcon className="h-5 w-5 text-sky-600" />
              <span>{title}</span>
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Choose an image from your library{multiple ? ' (you can choose more than one)' : ''}.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Gallery image picker"
            className="rounded-lg p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by title or category"
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-xs outline-none focus:ring-2 focus:ring-sky-500 dark:border-slate-800 dark:bg-slate-950"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            aria-label="Filter Gallery images by category"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:ring-2 focus:ring-sky-500 dark:border-slate-800 dark:bg-slate-950"
          >
            <option value="all">All categories</option>
            {categories.map((category) => <option key={category} value={category}>{category}</option>)}
          </select>
        </div>

        <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-950">
          <span className="text-slate-500">Need a new image? Upload it from your device.</span>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-sky-600 px-3 py-1.5 font-bold text-white transition-colors hover:bg-sky-700">
            {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <UploadCloud className="h-3.5 w-3.5" />}
            <span>{uploading ? 'Uploading...' : 'Upload to Gallery'}</span>
            <input
              ref={uploadInputRef}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={(event) => void handleUpload(event.target.files)}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 p-12 text-xs text-slate-400">
            <Loader2 className="h-5 w-5 animate-spin text-sky-600" />
            Loading images...
          </div>
        ) : filteredFiles.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400">
            {files.length ? 'No images match your search.' : 'No images yet. Upload one above.'}
          </div>
        ) : (
          <div className="grid max-h-[50vh] grid-cols-2 gap-3 overflow-y-auto no-scrollbar pr-1 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {filteredFiles.map((file) => (
              <button
                key={file._id}
                type="button"
                onClick={() => onSelect(file.url)}
                title={`${file.title} · ${file.category}`}
                className="group relative aspect-square overflow-hidden rounded-xl border border-slate-200 text-left shadow-sm transition-all hover:border-sky-500 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-sky-500 dark:border-slate-800"
              >
                <Image
                  src={file.url}
                  alt={file.title}
                  fill
                  unoptimized
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                  className="object-cover transition-transform group-hover:scale-105"
                />
                <span className="absolute inset-x-0 bottom-0 truncate bg-slate-950/75 px-2 py-1.5 text-[10px] font-semibold text-white">
                  {file.title}
                </span>
                <span className="absolute left-1.5 top-1.5 max-w-[calc(100%-12px)] truncate rounded-full bg-slate-950/75 px-2 py-1 text-[9px] text-white">
                  {file.category}
                </span>
              </button>
            ))}
          </div>
        )}

        <div className="flex justify-end border-t border-slate-100 pt-3 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold hover:bg-slate-100 dark:border-slate-800 dark:hover:bg-slate-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
