'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, Eye, X } from 'lucide-react';
import { Tilt } from '@/components/motion/Tilt';
import { ParallaxLayer } from '@/components/motion/Parallax';
import type { SerializedClientBrand } from '@/lib/brands';

function buildMarqueeHalfTrack(items: SerializedClientBrand[], minItems = 10): SerializedClientBrand[] {
  if (items.length === 0) return [];
  const filled: SerializedClientBrand[] = [];
  let cursor = 0;
  while (filled.length < minItems) {
    filled.push(items[cursor % items.length]);
    cursor += 1;
  }
  return filled;
}

function BrandSquareCard({
  brand,
  onInspect,
}: {
  brand: SerializedClientBrand;
  onInspect: (brand: SerializedClientBrand) => void;
}) {
  return (
    <div
      onClick={() => onInspect(brand)}
      className="group relative flex h-16 w-36 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl p-2 sm:h-20 sm:w-44 sm:p-2.5"
    >
      {/* Inner Rectangular Logo (Blurs smoothly on hover) */}
      <div className="flex h-full w-full items-center justify-center transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-95 group-hover:opacity-50 group-hover:blur-[3px]">
        {brand.logoUrl ? (
          <div className="relative h-full w-full">
            <Image
              src={brand.logoUrl}
              alt={brand.name}
              fill
              loading="eager"
              sizes="176px"
              unoptimized={brand.logoUrl.startsWith('/api/media')}
              className="object-contain"
            />
          </div>
        ) : (
          <div className="flex h-full w-full items-center justify-center rounded-xl bg-[#F5F7FA] text-sm font-black text-[#207BFF] dark:bg-[#207BFF]/15 dark:text-[#4EA5FF]">
            {brand.name.slice(0, 2).toUpperCase()}
          </div>
        )}
      </div>

      {/* Hover Eye Button */}
      <button
        type="button"
        aria-label={`View details for ${brand.name}`}
        onClick={(e) => {
          e.stopPropagation();
          onInspect(brand);
        }}
        className="absolute inset-0 m-auto flex h-10 w-10 scale-75 items-center justify-center rounded-full border border-white/30 bg-slate-950/75 text-white opacity-0 shadow-lg backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-100 group-hover:opacity-100 hover:bg-[#207BFF] hover:text-white cursor-pointer"
      >
        <Eye className="h-4 w-4" />
      </button>
    </div>
  );
}

function BrandElevatedCard({
  brand,
  onInspect,
}: {
  brand: SerializedClientBrand;
  onInspect: (brand: SerializedClientBrand) => void;
}) {
  return (
    <Tilt maxTilt={8} scale={1.03} glare={true} className="shrink-0 rounded-2xl">
      <button
        type="button"
        onClick={() => onInspect(brand)}
        aria-label={`View details for ${brand.name}`}
        className="group relative flex h-24 w-48 cursor-pointer items-center justify-center rounded-2xl border border-slate-200/70 bg-white px-7 py-5 shadow-[0_12px_32px_-18px_rgba(15,23,42,0.12)] transition-all duration-300 hover:border-[#4EA5FF]/70 hover:shadow-[0_18px_40px_-16px_rgba(32,123,255,0.2)] sm:h-28 sm:w-56 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-[#4EA5FF]/50"
      >
      {brand.logoUrl ? (
        <div className="relative h-full w-full transition-transform duration-300 group-hover:scale-105">
          <Image
            src={brand.logoUrl}
            alt={brand.name}
            fill
            loading="eager"
            sizes="224px"
            unoptimized={brand.logoUrl.startsWith('/api/media') || brand.logoUrl.startsWith('http')}
            className="object-contain"
          />
        </div>
      ) : (
        <span className="font-heading text-sm font-bold tracking-tight text-slate-800 dark:text-slate-200">
          {brand.name}
        </span>
      )}
      </button>
    </Tilt>
  );
}

export function ClientLogos({
  brands,
  variant = 'default',
}: {
  brands: SerializedClientBrand[];
  variant?: 'default' | 'cards';
}) {
  const [selectedBrand, setSelectedBrand] = useState<SerializedClientBrand | null>(null);

  const rowLoop = useMemo(() => {
    if (!brands || brands.length === 0) return [];
    const half = buildMarqueeHalfTrack(brands, 10);
    return [...half, ...half];
  }, [brands]);

  const rowTwoLoop = useMemo(() => {
    if (!brands || brands.length === 0) return [];
    const shift = Math.max(1, Math.floor(brands.length / 2));
    const shifted = [...brands.slice(shift), ...brands.slice(0, shift)];
    const half = buildMarqueeHalfTrack(shifted, 10);
    return [...half, ...half];
  }, [brands]);

  useEffect(() => {
    if (!selectedBrand) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedBrand(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedBrand]);

  if (!brands || brands.length === 0) return null;

  return (
    <>
      {variant === 'cards' ? (
        <section
          aria-label="Client partners"
          className="relative overflow-hidden bg-[#F5F7FA] px-4 py-14 sm:px-6 sm:py-16 lg:px-8 dark:bg-slate-950"
        >
          <ParallaxLayer yRange={[-75, 75]}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.12 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto max-w-5xl space-y-4 overflow-hidden sm:space-y-5"
          >
            {/* Soft Left & Right Edge Fades */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 z-10 w-14 bg-gradient-to-r from-slate-50/95 via-slate-50/70 to-transparent dark:from-slate-950 dark:via-slate-950/70 sm:w-32"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 z-10 w-14 bg-gradient-to-l from-slate-50/95 via-slate-50/70 to-transparent dark:from-slate-950 dark:via-slate-950/70 sm:w-32"
            />

            {/* Row 1: Smooth Left Marquee */}
            <ParallaxLayer xRange={[-140, 140]}>
            <div className="overflow-hidden py-1">
              <div className="flex w-max items-center gap-4 sm:gap-5 animate-marquee-left hover:[animation-play-state:paused]">
                {rowLoop.map((brand, idx) => (
                  <BrandElevatedCard
                    key={`r1-${brand._id}-${idx}`}
                    brand={brand}
                    onInspect={setSelectedBrand}
                  />
                ))}
              </div>
            </div>
            </ParallaxLayer>

            {/* Row 2: Smooth Right Marquee (Staggered) */}
            <ParallaxLayer xRange={[140, -140]}>
            <div className="overflow-hidden py-1">
              <div className="flex w-max items-center gap-4 sm:gap-5 animate-marquee-right hover:[animation-play-state:paused]">
                {rowTwoLoop.map((brand, idx) => (
                  <BrandElevatedCard
                    key={`r2-${brand._id}-${idx}`}
                    brand={brand}
                    onInspect={setSelectedBrand}
                  />
                ))}
              </div>
            </div>
            </ParallaxLayer>
          </motion.div>
          </ParallaxLayer>
        </section>
      ) : (
        <section
          aria-label="Client partners"
          className="relative overflow-hidden border-b border-slate-200/70 bg-white py-3 dark:border-slate-800/70 dark:bg-slate-950 sm:py-4"
        >
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.1 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            {/* Soft Left & Right Edge Fades */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-white to-transparent dark:from-slate-950 sm:w-20"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-white to-transparent dark:from-slate-950 sm:w-20"
            />

            {/* Single Continuous Square-Card Layer */}
            <div className="overflow-hidden">
              <div className="flex w-max items-center gap-4 animate-marquee-left hover:[animation-play-state:paused]">
                {rowLoop.map((brand, idx) => (
                  <BrandSquareCard
                    key={`${brand._id}-${idx}`}
                    brand={brand}
                    onInspect={setSelectedBrand}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        </section>
      )}

      {/* Brand Details Modal */}
      <AnimatePresence>
        {selectedBrand && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSelectedBrand(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="brand-detail-title"
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:p-7"
            >
              <button
                type="button"
                aria-label="Close brand details"
                onClick={() => setSelectedBrand(null)}
                className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300 dark:hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-4">
                {selectedBrand.logoUrl ? (
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-xs dark:border-slate-700">
                    <Image
                      src={selectedBrand.logoUrl}
                      alt={selectedBrand.name}
                      fill
                      loading="eager"
                      sizes="64px"
                      unoptimized={selectedBrand.logoUrl.startsWith('/api/media')}
                      className="object-contain"
                    />
                  </div>
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#F5F7FA] text-lg font-black text-[#207BFF] dark:bg-[#207BFF]/15 dark:text-[#4EA5FF]">
                    {selectedBrand.name.slice(0, 2).toUpperCase()}
                  </div>
                )}

                <div className="min-w-0 pr-8">
                  {selectedBrand.category && (
                    <p className="text-[11px] font-bold tracking-[0.16em] text-[#207BFF] dark:text-[#4EA5FF]">
                      {selectedBrand.category}
                    </p>
                  )}
                  <h3
                    id="brand-detail-title"
                    className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white"
                  >
                    {selectedBrand.name}
                  </h3>
                </div>
              </div>

              {selectedBrand.description && (
                <p className="mt-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {selectedBrand.description}
                </p>
              )}

              {selectedBrand.websiteUrl && /^https?:\/\//i.test(selectedBrand.websiteUrl) && (
                <div className="mt-6 flex justify-end border-t border-slate-100 pt-4 dark:border-slate-800">
                  <Link
                    href={selectedBrand.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#207BFF] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#4EA5FF] dark:bg-[#4EA5FF] dark:text-slate-950 dark:hover:bg-[#207BFF] dark:hover:text-white"
                  >
                    <span>Visit Website</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
