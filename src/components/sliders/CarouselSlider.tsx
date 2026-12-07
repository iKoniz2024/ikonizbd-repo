'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CarouselSliderProps {
  children: React.ReactNode;
  className?: string;
  /** gap between slides in px */
  gap?: number;
  /** autoplay interval in ms, 0 disables */
  autoplay?: number;
  /** accessible label */
  label?: string;
  /** show progress bar under the track */
  showProgress?: boolean;
  /** snap align */
  align?: 'start' | 'center';
}

/**
 * Lightweight, dependency-free horizontal slider.
 * Native scroll-snap + pointer drag + arrow controls + optional autoplay.
 * Used for hero/service/portfolio/testimonial carousels.
 */
export function CarouselSlider({
  children,
  className = '',
  gap = 24,
  autoplay = 0,
  label = 'Carousel',
  showProgress = true,
  align = 'start',
}: CarouselSliderProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const dragState = useRef({ active: false, startX: 0, startScroll: 0, moved: false });

  const updateState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setProgress(max > 0 ? el.scrollLeft / max : 0);
    setAtStart(el.scrollLeft <= 4);
    setAtEnd(el.scrollLeft >= max - 4);
  }, []);

  useEffect(() => {
    updateState();
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener('scroll', updateState, { passive: true });
    window.addEventListener('resize', updateState);
    return () => {
      el.removeEventListener('scroll', updateState);
      window.removeEventListener('resize', updateState);
    };
  }, [updateState]);

  // Autoplay (pauses on hover / focus / user interaction)
  useEffect(() => {
    if (!autoplay) return;
    const el = trackRef.current;
    if (!el) return;
    let paused = false;
    let raf = 0;
    let last = performance.now();
    const pause = () => {
      paused = true;
    };
    const resume = () => {
      paused = false;
      last = performance.now();
    };
    const tick = (now: number) => {
      if (!paused) {
        const dt = now - last;
        last = now;
        const max = el.scrollWidth - el.clientWidth;
        if (max > 0) {
          let next = el.scrollLeft + (dt / autoplay) * el.scrollWidth * 0.5;
          if (next >= max) next = 0;
          el.scrollLeft = next;
        }
      } else {
        last = now;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    el.addEventListener('pointerenter', pause);
    el.addEventListener('pointerleave', resume);
    el.addEventListener('focusin', pause);
    el.addEventListener('focusout', resume);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointerenter', pause);
      el.removeEventListener('pointerleave', resume);
      el.removeEventListener('focusin', pause);
      el.removeEventListener('focusout', resume);
    };
  }, [autoplay]);

  const scrollByPage = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(240, el.clientWidth * 0.8), behavior: 'smooth' });
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el || e.pointerType === 'touch') return;
    dragState.current = {
      active: true,
      startX: e.clientX,
      startScroll: el.scrollLeft,
      moved: false,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el || !dragState.current.active) return;
    const dx = e.clientX - dragState.current.startX;
    if (Math.abs(dx) > 4) dragState.current.moved = true;
    el.scrollLeft = dragState.current.startScroll - dx;
  };

  const endDrag = () => {
    const moved = dragState.current.moved;
    dragState.current.active = false;
    if (moved) {
      // Keep the "dragged" flag just long enough to swallow the synthetic click
      window.setTimeout(() => {
        dragState.current.moved = false;
      }, 0);
    }
  };

  return (
    <div className={`relative group/carousel ${className}`}>
      <div
        ref={trackRef}
        role="region"
        aria-label={label}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onClickCapture={(e) => {
          if (dragState.current.moved) {
            e.stopPropagation();
            e.preventDefault();
            dragState.current.moved = false;
          }
        }}
        className="flex overflow-x-auto no-scrollbar snap-x snap-mandatory"
        style={{
          gap: `${gap}px`,
          scrollSnapType: 'x mandatory',
          cursor: 'grab',
          alignItems: align === 'center' ? 'center' : undefined,
        }}
      >
        {React.Children.map(children, (child, i) => (
          <div
            className="snap-start shrink-0 min-w-0"
            style={{ scrollSnapAlign: align === 'center' ? 'center' : 'start' }}
            key={i}
          >
            {child}
          </div>
        ))}
      </div>

      {/* Edge arrows */}
      <button
        type="button"
        onClick={() => scrollByPage(-1)}
        disabled={atStart}
        aria-label={`${label} previous`}
        className={`hidden md:flex absolute -left-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full items-center justify-center bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 shadow-xl backdrop-blur transition-all duration-300 hover:scale-110 hover:text-[#207BFF] ${
          atStart ? 'opacity-0 pointer-events-none' : 'opacity-0 group-hover/carousel:opacity-100'
        }`}
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        type="button"
        onClick={() => scrollByPage(1)}
        disabled={atEnd}
        aria-label={`${label} next`}
        className={`hidden md:flex absolute -right-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full items-center justify-center bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 shadow-xl backdrop-blur transition-all duration-300 hover:scale-110 hover:text-[#207BFF] ${
          atEnd ? 'opacity-0 pointer-events-none' : 'opacity-0 group-hover/carousel:opacity-100'
        }`}
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {showProgress && (
        <div className="mt-5 h-[3px] w-full rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#207BFF] to-[#4EA5FF] transition-[width] duration-200 ease-out"
            style={{ width: `${Math.max(6, progress * 100)}%` }}
          />
        </div>
      )}
    </div>
  );
}
