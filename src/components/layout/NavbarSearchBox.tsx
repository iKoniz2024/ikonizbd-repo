'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Loader2, ArrowUpRight } from 'lucide-react';
import type { SearchResultItem } from '@/app/api/search/route';

interface NavbarSearchBoxProps {
  isActiveInstance?: boolean;
  onNavigate?: () => void;
  className?: string;
}

const TYPE_BADGE_STYLES: Record<SearchResultItem['type'], string> = {
  service: 'bg-[#F5F7FA] text-[#207BFF] dark:bg-[#207BFF]/15 dark:text-[#4EA5FF]',
  portfolio: 'bg-[#F5F7FA] text-[#207BFF] dark:bg-[#4EA5FF]/15 dark:text-[#4EA5FF]',
  pricing: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300',
};

const TYPE_LABELS: Record<SearchResultItem['type'], string> = {
  service: 'Service',
  portfolio: 'Portfolio',
  pricing: 'Pricing',
};

export function NavbarSearchBox({
  isActiveInstance = false,
  onNavigate,
  className = '',
}: NavbarSearchBoxProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [loading, setLoading] = useState(false);

  // Close on click outside or Escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        inputRef.current?.blur();
      }
      if (isActiveInstance && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen(true);
        inputRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isActiveInstance]);

  // Live database search (only when user has typed a keyword)
  useEffect(() => {
    const trimmed = query.trim();
    if (!open || !trimmed) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, {
          cache: 'no-store',
          signal: controller.signal,
        });
        const data = await res.json();
        if (res.ok && data.success && Array.isArray(data.results)) {
          setResults(data.results);
        } else {
          setResults([]);
        }
      } catch (err) {
        if ((err as { name?: string })?.name !== 'AbortError') {
          setResults([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 150);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [open, query]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <div
        onClick={() => {
          setOpen(true);
          inputRef.current?.focus();
        }}
        className="flex items-center gap-2 rounded-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-xs px-3.5 py-2 cursor-text transition-colors hover:border-slate-300 dark:hover:border-slate-700 focus-within:border-slate-400 dark:focus-within:border-slate-600"
      >
        <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            const nextValue = e.target.value;
            setQuery(nextValue);
            if (!nextValue.trim()) {
              setResults([]);
              setLoading(false);
            }
            if (!open) setOpen(true);
          }}
          placeholder="Search"
          aria-label="Search services and portfolio"
          className="w-full min-w-0 bg-transparent text-xs font-medium text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
        />
        {query ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setQuery('');
              setResults([]);
              setLoading(false);
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : (
          <kbd className="hidden xl:inline-flex items-center shrink-0 text-[10px] font-semibold text-slate-400 dark:text-slate-500 select-none">
            Ctrl + K
          </kbd>
        )}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-0 right-0 sm:left-auto sm:right-0 mt-2 w-full sm:w-80 md:w-96 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden z-50"
          >
            <div className="px-3.5 py-2 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-[10px] font-bold tracking-wider text-slate-400">
                {query.trim() ? 'Search Results' : 'Search'}
              </span>
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-400" />}
            </div>

            {!query.trim() ? (
              <div className="px-4 py-6 text-center">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Type to search Services, Portfolio, or Pricing.
                </p>
              </div>
            ) : results.length === 0 && !loading ? (
              <div className="px-4 py-8 text-center">
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  No results found
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Try searching by service name, category, or project title.
                </p>
              </div>
            ) : (
              <ul className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
                {results.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      onClick={() => {
                        setOpen(false);
                        onNavigate?.();
                      }}
                      className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors group"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-[#207BFF] dark:group-hover:text-[#4EA5FF] transition-colors">
                            {item.title}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold shrink-0 ${TYPE_BADGE_STYLES[item.type]}`}
                          >
                            {TYPE_LABELS[item.type]}
                          </span>
                        </div>
                        {item.subtitle && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            {item.subtitle}
                          </p>
                        )}
                      </div>
                      <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200 shrink-0" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
