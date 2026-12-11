'use client';

import React, { useMemo, useState } from 'react';
import { icons, Search, ChevronDown, X } from 'lucide-react';
import { DynamicLucideIcon, resolveLucideIconName } from '@/components/ui/DynamicLucideIcon';

const ALL_ICON_NAMES = Object.keys(icons).sort((a, b) => a.localeCompare(b));
const MAX_VISIBLE_ICONS = 60;

interface SearchableIconPickerProps {
  value?: string;
  onChange: (iconName: string) => void;
  label?: string;
}

export function SearchableIconPicker({
  value,
  onChange,
  label = 'Icon',
}: SearchableIconPickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const resolvedValue = resolveLucideIconName(value);

  const filteredIcons = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = q
      ? ALL_ICON_NAMES.filter((name) => name.toLowerCase().includes(q))
      : ALL_ICON_NAMES;
    return matches.slice(0, MAX_VISIBLE_ICONS);
  }, [query]);

  return (
    <div className="relative">
      {label && (
        <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
          {label}
        </label>
      )}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs flex items-center justify-between gap-2 hover:border-sky-400 transition-colors"
      >
        <span className="flex items-center gap-2 min-w-0">
          <DynamicLucideIcon name={value} className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
          <span className="truncate font-semibold text-slate-800 dark:text-slate-200">
            {value || resolvedValue}
          </span>
        </span>
        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="mt-2 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl space-y-2.5 z-30 relative">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search ${ALL_ICON_NAMES.length} icons...`}
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              aria-label="Close icon picker"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {filteredIcons.length === 0 ? (
            <p className="text-[11px] text-slate-500 text-center py-4">
              No icons matching &ldquo;{query}&rdquo;
            </p>
          ) : (
            <div className="grid grid-cols-5 sm:grid-cols-6 gap-1.5 max-h-52 overflow-y-auto no-scrollbar pr-1">
              {filteredIcons.map((iconName) => {
                const isSelected = resolvedValue === iconName || value === iconName;
                return (
                  <button
                    key={iconName}
                    type="button"
                    onClick={() => {
                      onChange(iconName);
                      setOpen(false);
                    }}
                    title={iconName}
                    className={`p-2 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all ${
                      isSelected
                        ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 shadow-sm'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <DynamicLucideIcon name={iconName} className="w-4 h-4" />
                    <span className="text-[9px] font-medium text-slate-500 truncate w-full text-center">
                      {iconName}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
