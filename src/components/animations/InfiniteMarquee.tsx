'use client';

import React, { useMemo } from 'react';
import { SerializedService } from '@/lib/cms';

interface InfiniteMarqueeProps {
  services?: SerializedService[];
}

export function InfiniteMarquee({ services }: InfiniteMarqueeProps) {
  // Dynamically extract active service titles from CMS with fallback
  const items = useMemo(() => {
    return (services || []).filter((s) => s.isActive !== false).map((s) => s.title);
  }, [services]);

  // Seamless loop by duplicating items
  const duplicated = useMemo(() => {
    if (items.length === 0) return [];
    // Ensure sufficient items for unbroken infinite scroll width
    return [...items, ...items, ...items, ...items];
  }, [items]);

  return (
    <div className="relative w-full overflow-hidden py-3.5 sm:py-4 border-y border-slate-800/80 bg-[#0B111E] text-slate-300 select-none">
      {/* Left and Right Edge Smooth Fades */}
      <div className="absolute left-0 top-0 bottom-0 w-20 sm:w-32 bg-gradient-to-r from-[#0B111E] to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-20 sm:w-32 bg-gradient-to-l from-[#0B111E] to-transparent z-10 pointer-events-none" />

      {/* Marquee Track: Calm, Sophisticated & Dynamic */}
      <div className="flex w-max animate-[marquee_36s_linear_infinite] hover:[animation-play-state:paused] items-center gap-8 sm:gap-12">
        {duplicated.map((title, idx) => (
          <div key={`${title}-${idx}`} className="flex items-center gap-8 sm:gap-12 flex-shrink-0">
            <span className="text-xs sm:text-sm font-bold tracking-[0.22em] text-slate-300 hover:text-white transition-colors cursor-default whitespace-nowrap">
              {title}
            </span>
            {/* Subtle Cool Dot Separator */}
            <span className="w-1.5 h-1.5 rounded-full bg-sky-400/60 shadow-[0_0_6px_rgba(56,189,248,0.4)] flex-shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
}
