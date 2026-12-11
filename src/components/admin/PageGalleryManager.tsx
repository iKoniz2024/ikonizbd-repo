'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Image as ImageIcon,
  Loader2,
  Plus,
  Replace,
  Search,
  Trash2,
} from 'lucide-react';
import type { MediaFileMeta } from '@/lib/media';
import { notifySiteContentUpdated } from '@/components/providers/SiteContentSync';
import {
  addPageGalleryImages,
  createPageKey,
  DEFAULT_PAGE_GALLERIES,
  movePageGalleryImage,
  removePageGalleryImage,
  replacePageGalleryImage,
  type PageGallery,
} from '@/lib/page-galleries';

interface PageGalleryManagerProps {
  files: MediaFileMeta[];
}

function isPageGallery(value: unknown): value is PageGallery {
  if (!value || typeof value !== 'object') return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.pageKey === 'string' &&
    typeof record.pageName === 'string' &&
    Array.isArray(record.imageFilenames) &&
    record.imageFilenames.every((filename) => typeof filename === 'string')
  );
}

export function PageGalleryManager({ files }: PageGalleryManagerProps) {
  const router = useRouter();
  const [pages, setPages] = useState<PageGallery[]>(DEFAULT_PAGE_GALLERIES);
  const [activePageKey, setActivePageKey] = useState('home');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [newPageName, setNewPageName] = useState('');
  const [query, setQuery] = useState('');
  const [selectedFilenames, setSelectedFilenames] = useState<string[]>([]);
  const [replacementIndex, setReplacementIndex] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    const loadPageGalleries = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetch('/api/page-galleries', { cache: 'no-store' });
        const data = await response.json();
        if (!response.ok || !data.success || !Array.isArray(data.pages)) {
          throw new Error(data.error || 'Failed to load page galleries.');
        }
        if (active) {
          const storedPages = (data.pages as unknown[]).filter(isPageGallery);
          setPages((current) => {
            const byKey = new Map(current.map((page) => [page.pageKey, page]));
            storedPages.forEach((page) => byKey.set(page.pageKey, page));
            return Array.from(byKey.values());
          });
        }
      } catch (loadError) {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : 'Failed to load page galleries.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadPageGalleries();
    return () => {
      active = false;
    };
  }, []);

  const activePage = pages.find((page) => page.pageKey === activePageKey) || {
    pageKey: activePageKey,
    pageName: activePageKey,
    imageFilenames: [],
  };
  const fileByName = useMemo(() => new Map(files.map((file) => [file.filename, file])), [files]);
  const assignedFilenames = new Set(activePage.imageFilenames);
  const filteredFiles = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return files.filter((file) => {
      if (!normalizedQuery) return true;
      return [file.title, file.filename, file.category, file.description, ...file.tags]
        .some((value) => value.toLowerCase().includes(normalizedQuery));
    });
  }, [files, query]);

  const savePageGallery = async (page: PageGallery, imageFilenames: string[]): Promise<boolean> => {
    setSaving(true);
    setError('');
    try {
      const response = await fetch('/api/page-galleries', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pageKey: page.pageKey,
          pageName: page.pageName,
          imageFilenames,
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.success || !isPageGallery(data.page)) {
        throw new Error(data.error || 'Failed to save page gallery.');
      }
      setPages((current) => {
        const existing = current.some((item) => item.pageKey === page.pageKey);
        const updated = current.map((item) => item.pageKey === page.pageKey ? data.page : item);
        return existing ? updated : [...updated, data.page];
      });
      router.refresh();
      notifySiteContentUpdated();
      return true;
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Failed to save page gallery.');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const createPage = async (event: React.FormEvent) => {
    event.preventDefault();
    const pageName = newPageName.trim();
    const pageKey = createPageKey(pageName);
    if (!pageName || !pageKey) {
      setError('Enter a page name using letters or numbers.');
      return;
    }
    if (pages.some((page) => page.pageKey === pageKey)) {
      setError('A page gallery with this name already exists.');
      return;
    }
    const created = await savePageGallery({ pageKey, pageName, imageFilenames: [] }, []);
    if (created) {
      setActivePageKey(pageKey);
      setNewPageName('');
    }
  };

  const toggleSelectedFilename = (filename: string) => {
    setSelectedFilenames((current) =>
      current.includes(filename)
        ? current.filter((item) => item !== filename)
        : [...current, filename]
    );
  };

  const addSelected = async () => {
    const next = addPageGalleryImages(activePage.imageFilenames, selectedFilenames);
    if (await savePageGallery(activePage, next)) setSelectedFilenames([]);
  };

  const removeAssigned = async (filename: string, index: number) => {
    const next = removePageGalleryImage(activePage.imageFilenames, index);
    if (await savePageGallery(activePage, next)) {
      setSelectedFilenames((current) => current.filter((item) => item !== filename));
      setReplacementIndex(null);
    }
  };

  const moveAssigned = async (index: number, direction: -1 | 1) => {
    const next = movePageGalleryImage(activePage.imageFilenames, index, direction);
    await savePageGallery(activePage, next);
  };

  const replaceAssigned = async (filename: string) => {
    if (replacementIndex === null) return;
    const next = replacePageGalleryImage(activePage.imageFilenames, replacementIndex, filename);
    if (!next) {
      setError('This image is already assigned to this page.');
      return;
    }
    if (await savePageGallery(activePage, next)) setReplacementIndex(null);
  };

  return (
    <section className="min-w-0 space-y-5 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-5 lg:p-6">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
            <ImageIcon className="h-5 w-5 text-sky-600" />
            Page Images
          </h3>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500">
            Choose the images shown on each page. Removing an image here does not delete it from your library.
          </p>
        </div>
        <label className="flex w-full flex-col gap-1 text-xs font-semibold text-slate-500 sm:w-auto sm:flex-row sm:items-center sm:gap-2">
          Page
          <select
            value={activePageKey}
            onChange={(event) => {
              setActivePageKey(event.target.value);
              setSelectedFilenames([]);
              setReplacementIndex(null);
              setError('');
            }}
            disabled={saving}
            className="min-h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-sky-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white sm:w-auto sm:min-w-40"
          >
            {pages.map((page) => (
              <option key={page.pageKey} value={page.pageKey}>{page.pageName}</option>
            ))}
          </select>
        </label>
      </header>

      <form onSubmit={(event) => void createPage(event)} className="flex flex-col gap-2 rounded-2xl bg-slate-50 p-3 dark:bg-slate-950 sm:flex-row">
        <input
          value={newPageName}
          onChange={(event) => setNewPageName(event.target.value)}
          maxLength={80}
          placeholder="New page name, e.g. Contact"
          aria-label="New page name"
          className="min-h-11 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:ring-2 focus:ring-sky-500 dark:border-slate-800 dark:bg-slate-900"
        />
        <button
          type="submit"
          disabled={saving || !newPageName.trim()}
          className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50 dark:bg-sky-600"
        >
          <Plus className="h-3.5 w-3.5" /> Add page
        </button>
      </form>

      {error && (
        <p role="alert" className="break-words rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-300">
          {error}
        </p>
      )}

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">{activePage.pageName} images</h4>
            <p className="text-[11px] text-slate-500">{activePage.imageFilenames.length} images · Change the order with the arrows.</p>
          </div>
          {replacementIndex !== null && (
            <div className="flex flex-col gap-1 rounded-xl bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-800 dark:bg-amber-950/30 dark:text-amber-300 sm:flex-row sm:items-center sm:gap-2">
              Choose a new image for item {replacementIndex + 1}.
              <button type="button" onClick={() => setReplacementIndex(null)} className="min-h-11 self-start font-bold underline sm:self-auto">Cancel</button>
            </div>
          )}
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 rounded-2xl bg-slate-50 p-8 text-xs text-slate-500 dark:bg-slate-950">
            <Loader2 className="h-4 w-4 animate-spin text-sky-600" /> Loading page galleries...
          </div>
        ) : activePage.imageFilenames.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 p-7 text-center text-xs text-slate-500 dark:border-slate-700">
            No images on this page yet. Choose images from the library below.
          </div>
        ) : (
          <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {activePage.imageFilenames.map((filename, index) => {
              const file = fileByName.get(filename);
              return (
                <li key={`${filename}-${index}`} className="flex min-w-0 gap-3 rounded-2xl border border-slate-200 p-2 dark:border-slate-800">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
                    {file ? (
                      <Image src={file.url} alt={file.title} fill unoptimized sizes="80px" className="object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[10px] text-slate-400">Missing image</div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-slate-800 dark:text-slate-100" title={file?.title || filename}>
                      {file?.title || filename}
                    </p>
                    <p className="mt-1 text-[10px] text-slate-500">Order {index + 1}</p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      <button type="button" disabled={saving || index === 0} onClick={() => void moveAssigned(index, -1)} aria-label={`Move ${file?.title || filename} up`} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-slate-200 p-1 text-slate-600 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300">
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button type="button" disabled={saving || index === activePage.imageFilenames.length - 1} onClick={() => void moveAssigned(index, 1)} aria-label={`Move ${file?.title || filename} down`} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-slate-200 p-1 text-slate-600 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300">
                        <ArrowDown className="h-3 w-3" />
                      </button>
                      <button type="button" disabled={saving} onClick={() => setReplacementIndex(index)} className="inline-flex min-h-11 items-center gap-1 rounded-md border border-sky-200 px-2.5 py-1 text-xs font-semibold text-sky-700 disabled:opacity-50 dark:border-sky-900 dark:text-sky-300">
                        <Replace className="h-3 w-3" /> Replace
                      </button>
                      <button type="button" disabled={saving} onClick={() => void removeAssigned(filename, index)} className="inline-flex min-h-11 items-center gap-1 rounded-md border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-700 disabled:opacity-50 dark:border-rose-900 dark:text-rose-300">
                        <Trash2 className="h-3 w-3" /> Remove
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>

      <div className="space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">Choose from image library</h4>
            <p className="text-[11px] text-slate-500">Select one or multiple images to add to {activePage.pageName}.</p>
          </div>
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search images"
              className="min-h-11 w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-8 pr-3 text-xs outline-none focus:ring-2 focus:ring-sky-500 dark:border-slate-800 dark:bg-slate-950"
            />
          </div>
        </div>

        {replacementIndex === null && selectedFilenames.length > 0 && (
          <button
            type="button"
            onClick={() => void addSelected()}
            disabled={saving}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
            Add {selectedFilenames.length} image{selectedFilenames.length === 1 ? '' : 's'}
          </button>
        )}

        {filteredFiles.length === 0 ? (
          <div className="rounded-2xl bg-slate-50 p-8 text-center text-xs text-slate-500 dark:bg-slate-950">
            {files.length ? 'No images match your search.' : 'Upload images to the library first.'}
          </div>
        ) : (
          <div className="grid max-h-[34rem] grid-cols-2 gap-3 overflow-y-auto no-scrollbar pr-1 sm:grid-cols-3 lg:grid-cols-4">
            {filteredFiles.map((file) => {
              const assigned = assignedFilenames.has(file.filename);
              const selected = selectedFilenames.includes(file.filename);
              const isReplacement = replacementIndex !== null;
              const duplicateReplacement = assigned && activePage.imageFilenames[replacementIndex ?? -1] !== file.filename;
              return (
                <button
                  key={file._id}
                  type="button"
                  disabled={saving || (!isReplacement && assigned) || (isReplacement && duplicateReplacement)}
                  onClick={() => {
                    if (replacementIndex !== null) {
                      void replaceAssigned(file.filename);
                    } else {
                      toggleSelectedFilename(file.filename);
                    }
                  }}
                  className={`group relative overflow-hidden rounded-xl border text-left transition focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:cursor-not-allowed disabled:opacity-60 ${
                    selected || (replacementIndex !== null && activePage.imageFilenames[replacementIndex] === file.filename)
                      ? 'border-sky-500 ring-2 ring-sky-500/30'
                      : 'border-slate-200 hover:border-sky-400 dark:border-slate-800'
                  }`}
                >
                  <div className="relative aspect-square bg-slate-100 dark:bg-slate-800">
                    <Image src={file.url} alt={file.title} fill unoptimized sizes="(max-width: 640px) 50vw, 25vw" className="object-cover transition-transform group-hover:scale-105" />
                    {assigned && replacementIndex === null && (
                      <span className="absolute right-1.5 top-1.5 rounded-full bg-emerald-600 px-2 py-1 text-[9px] font-bold text-white">Added</span>
                    )}
                    {replacementIndex === null && !assigned && (
                      <span className={`absolute left-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-md border text-[10px] font-bold ${selected ? 'border-sky-600 bg-sky-600 text-white' : 'border-white bg-slate-950/50 text-transparent'}`}>
                        ✓
                      </span>
                    )}
                    {replacementIndex !== null && (
                      <span className="absolute inset-x-0 bottom-0 bg-sky-700/90 px-2 py-1.5 text-center text-[10px] font-bold text-white">
                        {duplicateReplacement ? 'Already assigned' : 'Replace with this'}
                      </span>
                    )}
                  </div>
                  <span className="block truncate px-2 py-2 text-[10px] font-semibold text-slate-700 dark:text-slate-200" title={file.title}>
                    {file.title}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
