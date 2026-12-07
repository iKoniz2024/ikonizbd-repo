'use client';

import React, { useMemo } from 'react';
import { SerializedService } from '@/lib/cms';

interface TickerProps {
  services?: SerializedService[];
}

/**
 * Service ticker: pill-chip strip gliding on a single track, soft edge
 * fades, pauses on hover. (Fresh design — replaces the old plain-text marquee.)
 */
export function Ticker({ services }: TickerProps) {
  const items = useMemo(() => {
    return (services || []).filter((s) => s.isActive !== false).map((s) => s.title);
  }, [services]);

  const track = useMemo(() => [...items, ...items, ...items], [items]);

  return (
    <div className="relative w-full overflow-hidden border-y border-white/[0.06] bg-[#0B111E] select-none">
      <div className="absolute inset-y-0 left-0 w-16 sm:w-28 z-10 pointer-events-none bg-gradient-to-r from-[#0B111E] via-[#0B111E]/80 to-transparent" />
      <div className="absolute inset-y-0 right-0 w-16 sm:w-28 z-10 pointer-events-none bg-gradient-to-l from-[#0B111E] via-[#0B111E]/80 to-transparent" />

      <div className="flex w-max animate-ticker-run py-3 sm:py-3.5 hover:[animation-play-state:paused]">
        {track.map((title, idx) => (
          <span
            key={`${title}-${idx}`}
            className="group flex items-center gap-6 sm:gap-8 pr-6 sm:pr-8 whitespace-nowrap"
          >
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-[11px] sm:text-xs font-semibold tracking-[0.18em] text-slate-300 transition-colors duration-300 group-hover:border-[#4EA5FF]/40 group-hover:bg-[#4EA5FF]/10 group-hover:text-white">
              {title}
            </span>
            <span className="h-1 w-1 rounded-full bg-[#4EA5FF]/50" aria-hidden="true" />
          </span>
        ))}
      </div>
    </div>
  );
}
