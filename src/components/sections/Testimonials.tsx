'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Star } from 'lucide-react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { Magnet } from '@/components/motion/Magnet';
import type { SerializedTestimonial } from '@/lib/testimonials';

const STICKY_NAV_OFFSET = 74;
const SCROLL_PER_CARD_PX = 420;

const AVATAR_SLOTS = [
  'top-0 left-2 sm:-left-6 h-16 w-16 sm:h-20 sm:w-20',
  '-top-8 left-1/2 -translate-x-1/2 h-11 w-11 sm:h-12 sm:w-12',
  'top-16 -right-3 sm:-right-5 h-12 w-12 sm:h-14 sm:w-14',
  'bottom-4 -right-2 sm:-right-8 h-12 w-12 sm:h-14 sm:w-14',
];

function renderHighlightedTitle(title: string) {
  const words = title.trim().split(/\s+/);
  if (words.length < 3) return title;
  const highlightIdx = Math.min(words.length - 1, Math.max(1, Math.floor(words.length / 2)));
  return (
    <>
      <span>{words.slice(0, highlightIdx).join(' ')} </span>
      <span className="bg-gradient-to-r from-[#207BFF] to-[#4EA5FF] bg-clip-text text-transparent dark:from-[#4EA5FF] dark:to-[#207BFF]">
        {words[highlightIdx]}
      </span>
      {highlightIdx + 1 < words.length && (
        <span> {words.slice(highlightIdx + 1).join(' ')}</span>
      )}
    </>
  );
}

export function Testimonials({
  items,
  badge = 'Testimonials',
  title,
  subtitle,
}: {
  items: SerializedTestimonial[];
  badge?: string;
  title: string;
  subtitle: string;
}) {
  const containerRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  const count = items.length;
  const hasMultiple = count > 1;
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress: sectionScroll } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });
  const smoothParallax = useSpring(sectionScroll, {
    stiffness: 240,
    damping: 28,
    mass: 0.18,
  });
  const leftParallaxY = useTransform(smoothParallax, [0, 1], prefersReducedMotion ? [0, 0] : [140, -140]);
  const leftParallaxX = useTransform(smoothParallax, [0, 1], prefersReducedMotion ? [0, 0] : [-60, 60]);
  const leftParallaxZ = useTransform(smoothParallax, [0, 0.65, 1], prefersReducedMotion ? [0, 0, 0] : [0, 0, -280]);
  const leftParallaxScale = useTransform(smoothParallax, [0, 0.65, 1], prefersReducedMotion ? [1, 1, 1] : [1, 1, 0.78]);
  const leftParallaxOpacity = useTransform(smoothParallax, [0, 0.7, 1], prefersReducedMotion ? [1, 1, 1] : [1, 1, 0.2]);

  const rightParallaxY = useTransform(smoothParallax, [0, 1], prefersReducedMotion ? [0, 0] : [-140, 140]);
  const rightParallaxX = useTransform(smoothParallax, [0, 1], prefersReducedMotion ? [0, 0] : [60, -60]);
  const rightParallaxZ = useTransform(smoothParallax, [0, 0.65, 1], prefersReducedMotion ? [0, 0, 0] : [0, 0, -240]);
  const rightParallaxScale = useTransform(smoothParallax, [0, 0.65, 1], prefersReducedMotion ? [1, 1, 1] : [1, 1, 0.82]);

  const avatarsParallaxY = useTransform(smoothParallax, [0, 1], prefersReducedMotion ? [0, 0] : [220, -220]);
  const avatarsParallaxX = useTransform(smoothParallax, [0, 1], prefersReducedMotion ? [0, 0] : [-95, 95]);

  const backgroundAvatars = useMemo(() => {
    const unique = Array.from(
      new Set(items.map((item) => item.avatar?.trim()).filter(Boolean))
    );
    return unique.slice(0, AVATAR_SLOTS.length);
  }, [items]);

  const applyCardTransforms = useCallback(
    (floatIndex: number) => {
      for (let i = 0; i < count; i += 1) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const delta = i - floatIndex;

        if (delta < 0) {
          // Current/past card moves upward and shrinks into the background (diving inside)
          const d = Math.min(1.15, -delta);
          const y = -d * 58;
          const scale = 1 - d * 0.16;
          const opacity = Math.max(0, 1 - d * 1.18);
          el.style.transform = `translate3d(0, ${y}px, 0) scale(${scale})`;
          el.style.opacity = opacity.toFixed(3);
          el.style.zIndex = String(20 - Math.round(d * 10));
          el.style.pointerEvents = d < 0.35 ? 'auto' : 'none';
        } else {
          // Active (delta = 0) and next emerging card rising smoothly from below
          const d = Math.min(1.15, delta);
          const y = d * 92;
          const scale = 0.92 + (1 - Math.min(1, d)) * 0.08;
          const opacity = d <= 0.02 ? 1 : Math.max(0, 1 - Math.max(0, d - 0.1) * 1.15);
          el.style.transform = `translate3d(0, ${y}px, 0) scale(${scale})`;
          el.style.opacity = opacity.toFixed(3);
          el.style.zIndex = String(35 - Math.round(d * 6));
          el.style.pointerEvents = d < 0.35 ? 'auto' : 'none';
        }
      }
    },
    [count]
  );

  const updateScroll = useCallback(() => {
    if (!hasMultiple) {
      applyCardTransforms(0);
      return;
    }
    const container = containerRef.current;
    const sticky = stickyRef.current;
    if (!container || !sticky) return;

    const maxScroll = Math.max(1, container.offsetHeight - sticky.offsetHeight);
    const rect = container.getBoundingClientRect();
    const scrolled = Math.min(maxScroll, Math.max(0, STICKY_NAV_OFFSET - rect.top));
    const progress = scrolled / maxScroll;

    const floatIndex = progress * (count - 1);
    applyCardTransforms(floatIndex);

    const nearest = Math.min(count - 1, Math.max(0, Math.round(floatIndex)));
    setActiveIndex((prev) => (prev === nearest ? prev : nearest));
  }, [hasMultiple, count, applyCardTransforms]);

  const measureLayout = useCallback(() => {
    const container = containerRef.current;
    const sticky = stickyRef.current;
    if (!container || !sticky) return;

    if (!hasMultiple) {
      container.style.height = '';
      applyCardTransforms(0);
      return;
    }

    const scrollDistance = (count - 1) * SCROLL_PER_CARD_PX;
    container.style.height = `${sticky.offsetHeight + scrollDistance}px`;
    updateScroll();
  }, [hasMultiple, count, applyCardTransforms, updateScroll]);

  useEffect(() => {
    measureLayout();

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        updateScroll();
      });
    };

    const resizeObserver = new ResizeObserver(() => {
      measureLayout();
    });
    if (stickyRef.current) resizeObserver.observe(stickyRef.current);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measureLayout, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measureLayout);
    };
  }, [measureLayout, updateScroll]);

  if (count === 0) return null;

  return (
    <section
      ref={containerRef}
      aria-label="Client testimonials"
      className="relative bg-gradient-to-b from-[#F5F7FA] via-white to-[#F5F7FA] dark:from-slate-950 dark:via-slate-900 dark:to-slate-950"
    >
      <div
        ref={stickyRef}
        className="sticky top-[74px] z-20 overflow-x-clip py-14 sm:py-20 lg:py-16 xl:py-24"
      >
        <div
          style={{ perspective: 1100, transformStyle: 'preserve-3d' }}
          className="mx-auto grid max-w-7xl items-center gap-10 sm:gap-12 px-3.5 sm:px-10 lg:grid-cols-12 lg:gap-14 lg:px-12"
        >
          {/* Left Editorial Column */}
          <motion.div
            style={{ y: leftParallaxY, x: leftParallaxX, z: leftParallaxZ, scale: leftParallaxScale, opacity: leftParallaxOpacity }}
            className="lg:col-span-5 will-change-transform transform-gpu"
          >
            {badge && (
              <motion.span
                initial={{ opacity: 0, y: -14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.2 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-100 bg-white px-5 py-2 text-xs font-bold text-[#207BFF] shadow-[0_8px_28px_rgba(15,23,42,0.08)] dark:border-slate-800 dark:bg-slate-900 dark:text-[#4EA5FF]"
              >
                <span>{badge}</span>
                <span aria-hidden="true">~</span>
              </motion.span>
            )}

            <motion.h2
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 0.6, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl lg:text-[42px] lg:leading-[1.15]"
            >
              {renderHighlightedTitle(title)}
            </motion.h2>

            {subtitle && (
              <motion.p
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.2 }}
                transition={{ duration: 0.6, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                className="mt-4 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base"
              >
                {subtitle}
              </motion.p>
            )}

            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 0.55, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7 flex flex-wrap items-center gap-4"
            >
              <Magnet strength={0.28}>
                <Link
                  href="/portfolio"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#207BFF] to-[#4EA5FF] px-7 py-3.5 text-xs font-bold text-white shadow-[0_12px_28px_rgba(32,123,255,0.3)] transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_14px_32px_rgba(32,123,255,0.45)] sm:text-sm"
                >
                  <span>View More</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Magnet>

              {hasMultiple && (
                <span className="text-xs font-semibold tabular-nums text-slate-400 dark:text-slate-500">
                  {String(activeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
                </span>
              )}
            </motion.div>
          </motion.div>

          {/* Right Animated Card Stack + Floating Client Avatars */}
          <motion.div
            style={{ y: rightParallaxY, x: rightParallaxX, z: rightParallaxZ, scale: rightParallaxScale }}
            className="relative lg:col-span-7 will-change-transform transform-gpu"
          >
            {/* Dynamic Background Client Avatars from MongoDB */}
            <motion.div
              style={{ y: avatarsParallaxY, x: avatarsParallaxX }}
              className="pointer-events-none absolute inset-0 z-0 will-change-transform transform-gpu"
            >
            {backgroundAvatars.map((avatarUrl, idx) => (
              <motion.div
                key={`${avatarUrl}-${idx}`}
                aria-hidden="true"
                initial={{ opacity: 0, scale: 0.7 }}
                whileInView={{ opacity: 1, scale: 1 }}
                animate={{ y: [0, idx % 2 === 0 ? -7 : 7, 0] }}
                viewport={{ once: false, amount: 0.2 }}
                transition={{
                  opacity: { duration: 0.55, delay: 0.1 + idx * 0.08, ease: [0.22, 1, 0.36, 1] },
                  scale: { duration: 0.55, delay: 0.1 + idx * 0.08, ease: [0.22, 1, 0.36, 1] },
                  y: { duration: 4.5 + idx * 0.6, repeat: Infinity, ease: 'easeInOut' },
                }}
                className={`pointer-events-none absolute z-0 hidden overflow-hidden rounded-full border-2 border-white shadow-lg dark:border-slate-800 sm:block ${AVATAR_SLOTS[idx]}`}
              >
                <Image
                  src={avatarUrl}
                  alt=""
                  fill
                  loading="eager"
                  sizes="80px"
                  unoptimized={avatarUrl.startsWith('/api/media')}
                  className="object-cover"
                />
              </motion.div>
            ))}
            </motion.div>

            {/* Card Stack Stage */}
            <div className="relative z-10 mx-auto h-[270px] w-full max-w-[500px] sm:h-[250px]">
              {items.map((item, idx) => {
                const stars = Math.max(1, Math.min(5, item.rating || 5));
                return (
                  <article
                    key={item._id}
                    ref={(el) => {
                      cardRefs.current[idx] = el;
                    }}
                    className="absolute inset-0 flex flex-col justify-between rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.12)] will-change-transform dark:border-slate-800 dark:bg-slate-900 sm:p-7"
                  >
                    <div>
                      <div
                        aria-label={`${stars} out of 5 stars`}
                        className="flex items-center gap-1 text-amber-400"
                      >
                        {Array.from({ length: stars }).map((_, sIdx) => (
                          <Star key={sIdx} className="h-3.5 w-3.5 fill-current" />
                        ))}
                      </div>

                      <blockquote className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        “{item.quote}”
                      </blockquote>
                    </div>

                    <div className="mt-4 flex items-center gap-3.5">
                      {item.avatar && (
                        <div className="relative h-12 w-12 shrink-0 rounded-full bg-gradient-to-tr from-[#207BFF] to-[#4EA5FF] p-0.5 shadow-sm">
                          <div className="relative h-full w-full overflow-hidden rounded-full bg-white dark:bg-slate-900">
                            <Image
                              src={item.avatar}
                              alt={item.clientName}
                              fill
                              loading="eager"
                              sizes="48px"
                              unoptimized={item.avatar.startsWith('/api/media')}
                              className="object-cover"
                            />
                          </div>
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-extrabold text-slate-900 dark:text-white sm:text-base">
                          {item.clientName}
                        </p>
                        <p className="truncate text-xs font-semibold text-[#207BFF] dark:text-[#4EA5FF]">
                          {[item.designation, item.companyName].filter(Boolean).join(' · ')}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
