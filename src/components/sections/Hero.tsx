'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Layers,
  Pause,
  Play,
  Sparkles,
  Tag,
} from 'lucide-react';
import type { HomepageSettings } from '@/lib/homepage';
import type { SerializedService } from '@/lib/cms';
import { useModal } from '@/lib/context/ModalContext';

interface HeroSlide {
  id: string;
  title: string;
  category: string;
  shortDesc: string;
  image: string;
  startingPrice: string;
  turnaround: string;
  features: string[];
  serviceHref: string;
  quoteServiceTitle: string;
}

const SLIDE_INTERVAL_MS = 5500;

function TypingServicePhrase({ phrases }: { phrases: string[] }) {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  const safePhrases = phrases.length > 0 ? phrases : ['Master Retouching'];
  const currentPhrase = safePhrases[phraseIndex % safePhrases.length] || '';

  useEffect(() => {
    const atEnd = !isDeleting && charCount >= currentPhrase.length;
    const atStart = isDeleting && charCount <= 0;

    let delay = isDeleting ? 32 : 58;
    if (atEnd) delay = 2200;
    if (atStart) delay = 260;

    const timer = setTimeout(() => {
      if (atEnd) {
        setIsDeleting(true);
      } else if (atStart) {
        setIsDeleting(false);
        setPhraseIndex((prev) => (prev + 1) % safePhrases.length);
      } else {
        setCharCount((prev) => prev + (isDeleting ? -1 : 1));
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [charCount, isDeleting, currentPhrase, safePhrases.length]);

  const displayed = currentPhrase.slice(0, charCount);

  return (
    <span className="inline-flex items-baseline">
      <span className="bg-gradient-to-r from-[#207BFF] to-[#4EA5FF] dark:from-[#4EA5FF] dark:to-[#207BFF] bg-clip-text text-transparent">
        {displayed}
      </span>
      <span
        aria-hidden="true"
        className="ml-1 inline-block h-[0.9em] w-[3px] translate-y-[0.08em] rounded-full bg-[#207BFF] dark:bg-[#4EA5FF] animate-pulse"
      />
    </span>
  );
}

export function Hero({
  hero,
  services = [],
}: {
  hero: HomepageSettings['hero'];
  services?: SerializedService[];
}) {
  const { openQuoteModal } = useModal();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [manualPause, setManualPause] = useState(false);

  const slides: HeroSlide[] = useMemo(() => {
    if (services.length > 0) {
      return services.map((service) => ({
        id: service._id || service.slug,
        title: service.title,
        category: service.category || 'Post-Production',
        shortDesc: service.shortDesc || hero.subtitle || '',
        image:
          service.afterImage ||
          service.beforeImage ||
          service.gallery?.[0] ||
          hero.heroImage ||
          '',
        startingPrice: service.startingPrice || '',
        turnaround: service.turnaround || '',
        features: Array.isArray(service.features) ? service.features.slice(0, 3) : [],
        serviceHref: service.slug ? `/services#${service.slug}` : '/services',
        quoteServiceTitle: service.title,
      }));
    }

    return [
      {
        id: 'hero-default',
        title: hero.titleHighlight || hero.title,
        category: hero.badge || 'Studio',
        shortDesc: hero.subtitle || '',
        image: hero.heroImage || '',
        startingPrice: hero.trustBadges?.[0]?.title || '',
        turnaround: hero.trustBadges?.[1]?.subtitle || '',
        features: (hero.trustBadges || []).slice(0, 3).map((b) => `${b.title} — ${b.subtitle}`),
        serviceHref: hero.secondaryCtaLink || '/services',
        quoteServiceTitle: hero.titleHighlight || hero.title,
      },
    ];
  }, [services, hero]);

  const typingPhrases = useMemo(() => {
    const titles = slides.map((s) => s.title).filter(Boolean);
    if (hero.titleHighlight && !titles.includes(hero.titleHighlight)) {
      return [hero.titleHighlight, ...titles];
    }
    return titles;
  }, [slides, hero.titleHighlight]);

  const safeIndex = slides.length > 0 ? activeIndex % slides.length : 0;
  const currentSlide = slides[safeIndex];
  const nextSlide = slides[(safeIndex + 1) % slides.length];
  const effectivelyPaused = isPaused || manualPause;

  useEffect(() => {
    if (slides.length <= 1 || effectivelyPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, SLIDE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [slides.length, effectivelyPaused]);

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative overflow-hidden bg-gradient-to-b from-[#F5F7FA] via-white to-[#F5F7FA]/90 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900 text-slate-900 dark:text-white border-b border-slate-200/70 dark:border-slate-800/70"
    >
      {/* Architectural Subtle Dot Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.35] dark:opacity-[0.15]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgb(148 163 184 / 0.35) 1px, transparent 0)',
          backgroundSize: '28px 28px',
        }}
      />

      <div className="relative mx-auto max-w-7xl px-6 sm:px-10 lg:px-12 pt-28 sm:pt-32 lg:pt-36 pb-14 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12">
          {/* LEFT STAGE: Editorial Headline + Live Typing + Active Service Showcase */}
          <div className="lg:col-span-7 space-y-6">
            {/* Main Headline with Typing Service Effect */}
            <div className="space-y-2">
              <h1 className="text-3xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight leading-[1.08] text-slate-900 dark:text-white">
                {hero.title}
                <span className="block mt-1 min-h-[1.2em]">
                  <TypingServicePhrase phrases={typingPhrases} />
                </span>
              </h1>
            </div>

            {/* Active Service Dynamic Panel */}
            <div className="rounded-3xl bg-white/85 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-6 shadow-sm relative overflow-hidden">
              {/* Slide Auto-Advance Progress Line */}
              {slides.length > 1 && (
                <div className="absolute top-0 left-0 right-0 h-[2.5px] bg-slate-100 dark:bg-slate-800">
                  <motion.div
                    key={`${currentSlide.id}-${effectivelyPaused ? 'paused' : 'running'}`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: effectivelyPaused ? 0 : 1 }}
                    transition={{
                      duration: effectivelyPaused ? 0.2 : SLIDE_INTERVAL_MS / 1000,
                      ease: 'linear',
                    }}
                    style={{ transformOrigin: 'left' }}
                    className="h-full bg-gradient-to-r from-[#207BFF] to-[#4EA5FF]"
                  />
                </div>
              )}

              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSlide.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F7FA] dark:bg-[#207BFF]/15 border border-[#4EA5FF]/40 dark:border-[#4EA5FF]/40 px-3 py-1 text-[11px] font-bold text-[#207BFF] dark:text-[#4EA5FF]">
                      <Layers className="w-3 h-3" />
                      <span>{currentSlide.category}</span>
                    </span>
                    {slides.length > 1 && (
                      <span className="text-[11px] font-heading tabular-nums font-semibold text-slate-400">
                        {String(safeIndex + 1).padStart(2, '0')} /{' '}
                        {String(slides.length).padStart(2, '0')}
                      </span>
                    )}
                  </div>

                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                      {currentSlide.title}
                    </h2>
                    {currentSlide.shortDesc && (
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-2">
                        {currentSlide.shortDesc}
                      </p>
                    )}
                  </div>

                  {currentSlide.features.length > 0 && (
                    <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                      {currentSlide.features.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300"
                        >
                          <Check className="w-3.5 h-3.5 text-[#207BFF] dark:text-[#4EA5FF] shrink-0" />
                          <span className="truncate">{feat}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <motion.button
                      type="button"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => openQuoteModal(currentSlide.quoteServiceTitle)}
                      className="group inline-flex items-center gap-2 rounded-full bg-[#207BFF] hover:bg-[#4EA5FF] px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-[#207BFF]/25 transition-colors cursor-pointer"
                    >
                      <span>{hero.primaryCtaText || 'Get a Quote'}</span>
                      <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </motion.button>

                    <Link
                      href={currentSlide.serviceHref}
                      className="inline-flex items-center gap-2 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-5 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-[#4EA5FF] dark:hover:border-[#4EA5FF] hover:text-[#207BFF] dark:hover:text-[#4EA5FF] transition-colors"
                    >
                      <span>Explore Details</span>
                    </Link>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* RIGHT STAGE: Layered Interactive Card Stack + Floating Telemetry */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              {/* Back-Stacked Peek Card (Next Service Preview) */}
              {slides.length > 1 && (
                <div
                  aria-hidden="true"
                  className="hidden sm:block absolute inset-0 translate-x-4 translate-y-4 rotate-2 rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-gradient-to-br from-[#F5F7FA] to-[#4EA5FF]/15 dark:from-slate-900 dark:to-slate-800/80 shadow-md overflow-hidden opacity-85"
                >
                  {nextSlide.image && (
                    <Image
                      src={nextSlide.image}
                      alt=""
                      fill
                      loading="eager"
                      sizes="(max-width: 1024px) 90vw, 40vw"
                      unoptimized={nextSlide.image.startsWith('/api/media')}
                      className="object-cover opacity-35 blur-[1px]"
                    />
                  )}
                </div>
              )}

              {/* Main Interactive Showcase Card */}
              <motion.div
                whileHover={{ y: -4 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="group relative aspect-[4/4.3] w-full overflow-hidden rounded-3xl border border-white dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl shadow-slate-900/10"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentSlide.id}
                    initial={{ opacity: 0, scale: 1.06 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0"
                  >
                    {currentSlide.image ? (
                      <Image
                        src={currentSlide.image}
                        alt={currentSlide.title}
                        fill
                        priority={safeIndex === 0}
                        loading={safeIndex === 0 ? 'eager' : undefined}
                        sizes="(max-width: 1024px) 100vw, 42vw"
                        unoptimized={currentSlide.image.startsWith('/api/media')}
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#F5F7FA] via-white to-[#4EA5FF]/15 dark:from-slate-900 dark:to-slate-800 p-8 text-center">
                        <div className="w-14 h-14 rounded-2xl bg-white dark:bg-slate-800 shadow-sm flex items-center justify-center mb-4">
                          <Sparkles className="w-7 h-7 text-[#207BFF] dark:text-[#4EA5FF]" />
                        </div>
                        <p className="text-base font-bold text-slate-800 dark:text-slate-100">
                          {currentSlide.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                          {currentSlide.category}
                        </p>
                      </div>
                    )}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/60 via-slate-950/10 to-transparent" />
                  </motion.div>
                </AnimatePresence>

                {/* Bottom Overlay Info + Slider Controls */}
                <div className="absolute bottom-4 left-4 right-4 z-10 flex items-end justify-between gap-3">
                  <div className="min-w-0 rounded-2xl bg-white/90 dark:bg-slate-950/85 backdrop-blur-md px-3.5 py-2.5 border border-white/60 dark:border-slate-800 shadow-sm">
                    <p className="text-[10px] font-bold tracking-wider text-[#207BFF] dark:text-[#4EA5FF] truncate">
                      {currentSlide.category}
                    </p>
                    <p className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                      {currentSlide.title}
                    </p>
                  </div>

                  {slides.length > 1 && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setManualPause((prev) => !prev)}
                        aria-label={manualPause ? 'Resume slideshow' : 'Pause slideshow'}
                        className="w-9 h-9 rounded-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center shadow-sm hover:bg-white dark:hover:bg-slate-800 transition-colors"
                      >
                        {manualPause ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={goPrev}
                        aria-label="Previous service slide"
                        className="w-9 h-9 rounded-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center shadow-sm hover:bg-white dark:hover:bg-slate-800 transition-colors"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={goNext}
                        aria-label="Next service slide"
                        className="w-9 h-9 rounded-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center shadow-sm hover:bg-white dark:hover:bg-slate-800 transition-colors"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>

              {/* Gently Floating Telemetry Pills */}
              {currentSlide.startingPrice && (
                <motion.div
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="hidden sm:flex items-center gap-2.5 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5 shadow-lg absolute -left-5 top-7 z-10"
                >
                  <div className="w-8 h-8 rounded-xl bg-[#F5F7FA] dark:bg-[#207BFF]/15 text-[#207BFF] dark:text-[#4EA5FF] flex items-center justify-center shrink-0">
                    <Tag className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <p className="text-[9px] font-bold tracking-wider text-slate-400">
                      Starting At
                    </p>
                    <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                      {currentSlide.startingPrice}
                    </p>
                  </div>
                </motion.div>
              )}

              {currentSlide.turnaround && (
                <motion.div
                  animate={{ y: [0, 5, 0] }}
                  transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
                  className="hidden sm:flex items-center gap-2.5 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5 shadow-lg absolute -right-4 top-20 z-10"
                >
                  <div className="w-8 h-8 rounded-xl bg-[#F5F7FA] dark:bg-[#4EA5FF]/15 text-[#4EA5FF] dark:text-[#4EA5FF] flex items-center justify-center shrink-0">
                    <Clock className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <p className="text-[9px] font-bold tracking-wider text-slate-400">
                      Turnaround
                    </p>
                    <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                      {currentSlide.turnaround}
                    </p>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Interactive Service Dock */}
        {slides.length > 1 && (
          <div className="mt-12 pt-7 border-t border-slate-200/70 dark:border-slate-800/70">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {slides.slice(0, 4).map((slide, idx) => {
                const isSelected = idx === safeIndex;
                return (
                  <motion.button
                    key={slide.id}
                    type="button"
                    whileHover={{ y: -2 }}
                    onClick={() => setActiveIndex(idx)}
                    className={`relative text-left rounded-2xl border p-4 transition-colors duration-200 cursor-pointer overflow-hidden ${isSelected
                      ? 'border-[#4EA5FF]/60 dark:border-[#4EA5FF]/40 bg-white dark:bg-slate-900 shadow-md shadow-[#207BFF]/5'
                      : 'border-slate-200/70 dark:border-slate-800/70 bg-white/60 dark:bg-slate-900/40 hover:bg-white dark:hover:bg-slate-900'
                      }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="heroServiceDockIndicator"
                        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                        className="absolute left-0 top-3 bottom-3 w-1 rounded-r-full bg-gradient-to-b from-[#207BFF] to-[#4EA5FF]"
                      />
                    )}
                    <div className="flex items-center justify-between gap-2">
                      <p
                        className={`text-sm font-bold truncate ${isSelected
                          ? 'text-[#207BFF] dark:text-[#4EA5FF]'
                          : 'text-slate-800 dark:text-slate-200'
                          }`}
                      >
                        {slide.title}
                      </p>
                      <span className="text-[10px] font-heading tabular-nums font-bold text-slate-400 shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                      {slide.shortDesc || slide.category}
                    </p>
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
