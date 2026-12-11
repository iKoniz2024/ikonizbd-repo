'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { motion, useInView } from 'framer-motion';
import { ChevronDown, ChevronUp, MoveHorizontal } from 'lucide-react';
import { Tilt } from '@/components/motion/Tilt';
import { Magnet } from '@/components/motion/Magnet';
import { ParallaxLayer } from '@/components/motion/Parallax';
import type { BeforeAfterGalleryItem } from '@/lib/homepage';

const EASE = [0.22, 1, 0.36, 1] as const;

function BeforeAfterComparison({
  item,
  index,
}: {
  item: BeforeAfterGalleryItem;
  index: number;
}) {
  const cardRef = useRef<HTMLElement>(null);
  const isInView = useInView(cardRef, { once: false, amount: 0.35 });
  const [position, setPosition] = useState(50);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (hasInteracted) return;
    if (!isInView) {
      return;
    }

    let rafId = 0;
    const startDelay = (index % 3) * 140;
    const duration = 1150;
    const startTime = performance.now() + startDelay;

    const tick = (now: number) => {
      if (now < startTime) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      const t = Math.min(1, (now - startTime) / duration);
      // Smooth wave: 50 -> 24 -> 68 -> 50
      const sweep = Math.sin(t * Math.PI * 2) * (1 - t) * 26;
      setPosition(50 - sweep);
      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setPosition(50);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isInView, hasInteracted, index]);

  const handleRangeChange = (value: number) => {
    setHasInteracted(true);
    setPosition(value);
  };

  return (
    <article
      ref={cardRef}
      className="group relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition-all duration-500 hover:-translate-y-1.5 hover:border-[#4EA5FF]/70 hover:shadow-[0_24px_48px_-16px_rgba(32,123,255,0.28)] dark:border-slate-800 dark:bg-slate-900 dark:hover:border-[#4EA5FF]/50"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[#F5F7FA] dark:bg-slate-800">
        <Image
          src={item.afterImage}
          alt={`${item.title} - ${item.afterLabel}`}
          fill
          loading="eager"
          sizes="(max-width: 768px) 100vw, 33vw"
          unoptimized={item.afterImage.startsWith('/api/media') || item.afterImage.startsWith('http')}
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <Image
            src={item.beforeImage}
            alt={`${item.title} - ${item.beforeLabel}`}
            fill
            loading="eager"
            sizes="(max-width: 768px) 100vw, 33vw"
            unoptimized={item.beforeImage.startsWith('/api/media') || item.beforeImage.startsWith('http')}
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        </div>

        {/* Before / After Labels */}
        <span
          className={`pointer-events-none absolute left-3 top-3 rounded-full bg-slate-950/70 px-3 py-1 text-[10px] font-bold tracking-wider text-white backdrop-blur-md transition-opacity duration-300 ${
            position < 16 ? 'opacity-25' : 'opacity-100'
          }`}
        >
          {item.beforeLabel}
        </span>
        <span
          className={`pointer-events-none absolute right-3 top-3 rounded-full bg-[#207BFF]/90 px-3 py-1 text-[10px] font-bold tracking-wider text-white backdrop-blur-md transition-opacity duration-300 ${
            position > 84 ? 'opacity-25' : 'opacity-100'
          }`}
        >
          {item.afterLabel}
        </span>

        {/* Divider Line + Interactive Handle */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 top-0 w-0.5 -translate-x-1/2 bg-white/95 shadow-[0_0_12px_rgba(32,123,255,0.65)]"
          style={{ left: `${position}%` }}
        >
          <div
            className={`absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#207BFF] text-white ring-4 ring-white/90 shadow-lg transition-transform duration-200 ${
              isDragging ? 'scale-110 bg-[#4EA5FF]' : 'group-hover:scale-105'
            }`}
          >
            <MoveHorizontal className="h-4 w-4" />
          </div>
        </div>

        <input
          type="range"
          min="0"
          max="100"
          value={position}
          onChange={(event) => handleRangeChange(Number(event.target.value))}
          onPointerDown={() => setIsDragging(true)}
          onPointerUp={() => setIsDragging(false)}
          onPointerCancel={() => setIsDragging(false)}
          aria-label={`Compare before and after for ${item.title}`}
          className="absolute inset-0 z-10 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
    </article>
  );
}

const CARD_DIRECTIONS = [
  { x: -28, y: 12, scale: 0.96 },
  { x: 0, y: 28, scale: 0.94 },
  { x: 28, y: 12, scale: 0.96 },
] as const;

export function BeforeAfterSlider({
  items,
  title,
  subtitle,
}: {
  items: BeforeAfterGalleryItem[];
  title: string;
  subtitle: string;
}) {
  const [expanded, setExpanded] = useState(false);

  const visibleItems = items
    .filter((item) => item.isActive && item.beforeImage && item.afterImage)
    .sort((a, b) => a.order - b.order);

  if (visibleItems.length === 0) return null;

  const hasMore = visibleItems.length > 6;
  const displayedItems = expanded ? visibleItems : visibleItems.slice(0, 6);

  return (
    <section className="overflow-x-clip bg-[#F5F7FA] py-20 dark:bg-slate-900">
      <div className="mx-auto max-w-7xl px-3.5 sm:px-10 lg:px-12">
        <ParallaxLayer yRange={[-90, 90]}>
        <header className="mx-auto max-w-3xl text-center">
          <motion.p
            initial={{ opacity: 0, y: -14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="font-badge text-[#207BFF] dark:text-[#4EA5FF]"
          >
            Before &amp; After
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 20, filter: 'blur(4px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.65, delay: 0.06, ease: EASE }}
            className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl"
          >
            {title}
          </motion.h2>
          {subtitle && (
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.25 }}
              transition={{ duration: 0.6, delay: 0.12, ease: EASE }}
              className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base"
            >
              {subtitle}
            </motion.p>
          )}
          <motion.div
            aria-hidden="true"
            initial={{ scaleX: 0, opacity: 0 }}
            whileInView={{ scaleX: 1, opacity: 1 }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.7, delay: 0.18, ease: EASE }}
            className="mx-auto mt-5 h-0.5 w-16 origin-center rounded-full bg-gradient-to-r from-[#207BFF] to-[#4EA5FF]"
          />
        </header>
        </ParallaxLayer>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {displayedItems.map((item, idx) => {
            const offset = CARD_DIRECTIONS[idx % CARD_DIRECTIONS.length];
            return (
              <ParallaxLayer
                key={item.id}
                yRange={idx % 3 === 0 ? [130, -130] : idx % 3 === 1 ? [-130, 130] : [160, -160]}
              >
              <motion.div
                initial={{ opacity: 0, x: offset.x, y: offset.y, scale: offset.scale }}
                whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                viewport={{ once: false, amount: 0.15 }}
                transition={{ duration: 0.65, delay: (idx % 3) * 0.09, ease: EASE }}
              >
                <Tilt maxTilt={4} scale={1.01} glare={false} className="rounded-3xl">
                  <BeforeAfterComparison item={item} index={idx} />
                </Tilt>
              </motion.div>
              </ParallaxLayer>
            );
          })}
        </div>

        {hasMore && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="mt-10 flex justify-center"
          >
            <Magnet strength={0.25}>
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-full bg-[#207BFF] px-7 py-3 text-xs font-bold tracking-wider text-white shadow-md shadow-[#207BFF]/25 transition-all duration-300 hover:scale-[1.03] hover:bg-[#4EA5FF] active:scale-[0.98] cursor-pointer sm:text-sm"
              >
                <span>{expanded ? 'Show Less' : 'Show More'}</span>
                {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>
            </Magnet>
          </motion.div>
        )}
      </div>
    </section>
  );
}