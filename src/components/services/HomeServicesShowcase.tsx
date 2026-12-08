'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { SerializedService } from '@/lib/cms';
import type { PageGalleryImage } from '@/lib/page-galleries';

interface ContinuousServiceSlide {
  id: string;
  serviceIndex: number;
  serviceId: string;
  serviceTitle: string;
  url: string;
  title: string;
  detail: string;
  tags: string[];
}

function buildAllServiceSlides(
  services: SerializedService[],
  galleryImages: PageGalleryImage[]
): ContinuousServiceSlide[] {
  const slides: ContinuousServiceSlide[] = [];

  services.forEach((service, serviceIndex) => {
    const seenForService = new Set<string>();
    const tags = [
      service.category,
      ...(service.features || []).slice(0, 2),
    ].filter(Boolean);

    const detail =
      [service.startingPrice, service.turnaround].filter(Boolean).join(' · ') ||
      service.shortDesc;

    const pushSlide = (url: string | undefined, title: string, customDetail = detail) => {
      const clean = url?.trim();
      if (!clean || seenForService.has(clean)) return;
      seenForService.add(clean);
      slides.push({
        id: `${service._id}-${slides.length}`,
        serviceIndex,
        serviceId: service._id,
        serviceTitle: service.title,
        url: clean,
        title,
        detail: customDetail,
        tags,
      });
    };

    pushSlide(service.afterImage, service.title);
    pushSlide(service.beforeImage, `${service.title} — Raw`);
    for (const galleryUrl of service.gallery || []) {
      pushSlide(galleryUrl, service.title);
    }

    if (seenForService.size === 0 && galleryImages.length > 0) {
      const gImg = galleryImages[serviceIndex % galleryImages.length];
      if (gImg?.url) {
        pushSlide(gImg.url, gImg.title || service.title, service.shortDesc || detail);
      }
    }
  });

  return slides;
}

const STICKY_NAV_OFFSET = 74;

function ServiceImageCard({
  slide,
  sizes,
  className,
}: {
  slide: ContinuousServiceSlide;
  sizes: string;
  className: string;
}) {
  return (
    <article className={`group relative overflow-hidden bg-slate-900 ${className}`}>
      <Image
        src={slide.url}
        alt={slide.title}
        fill
        loading="eager"
        sizes={sizes}
        unoptimized={slide.url.startsWith('/api/media') || slide.url.startsWith('http')}
        className="object-cover scale-100 transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.12]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent opacity-0 transition-opacity duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-100"
      />

      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 text-white opacity-0 translate-y-4 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-100 group-hover:translate-y-0">
        <h3 className="text-lg font-extrabold tracking-tight drop-shadow-sm sm:text-xl lg:text-2xl">
          {slide.title}
        </h3>
        {slide.detail && (
          <p className="mt-1.5 max-w-md line-clamp-2 text-xs leading-relaxed text-white/85 sm:text-sm">
            {slide.detail}
          </p>
        )}
        {slide.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {slide.tags.map((tag) => (
              <span
                key={`${slide.id}-${tag}`}
                className="rounded-full border border-white/25 bg-black/35 px-3 py-1 text-[10px] font-bold tracking-wider text-white backdrop-blur-xs"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

export function HomeServicesShowcase({
  services,
  galleryImages = [],
}: {
  services: SerializedService[];
  galleryImages?: PageGalleryImage[];
}) {
  const containerRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const metricsRef = useRef({
    startX: 0,
    horizontalDistance: 0,
  });

  const [activeServiceIndex, setActiveServiceIndex] = useState(0);

  const allSlides = useMemo(
    () => buildAllServiceSlides(services, galleryImages),
    [services, galleryImages]
  );

  const updateMetricsAndPosition = useCallback(() => {
    const container = containerRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!container || !viewport || !track) return;

    const isDesktop = window.innerWidth >= 1024;
    if (!isDesktop) {
      container.style.height = '';
      track.style.transform = 'translate3d(0, 0, 0)';
      return;
    }

    const viewportWidth = viewport.clientWidth;
    const trackWidth = track.scrollWidth;
    const startX = 0;
    const horizontalDistance = Math.max(0, trackWidth - viewportWidth);

    metricsRef.current = { startX, horizontalDistance };

    const stickyHeight = window.innerHeight - STICKY_NAV_OFFSET;
    const totalHeight = stickyHeight + horizontalDistance;
    container.style.height = `${totalHeight}px`;

    const rect = container.getBoundingClientRect();
    const scrolled = STICKY_NAV_OFFSET - rect.top;
    const progress =
      horizontalDistance > 0
        ? Math.max(0, Math.min(1, scrolled / horizontalDistance))
        : 0;

    const translateX = startX - progress * horizontalDistance;
    track.style.transform = `translate3d(${translateX}px, 0, 0)`;

    if (allSlides.length > 0) {
      const slideIdx = Math.min(
        allSlides.length - 1,
        Math.floor(progress * allSlides.length)
      );
      const nextServiceIdx = allSlides[slideIdx]?.serviceIndex ?? 0;
      setActiveServiceIndex(nextServiceIdx);
    }
  }, [allSlides]);

  useEffect(() => {
    let rafId = 0;
    const onScrollOrResize = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateMetricsAndPosition);
    };

    rafId = requestAnimationFrame(updateMetricsAndPosition);
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [updateMetricsAndPosition]);

  const scrollToService = useCallback(
    (serviceIdx: number) => {
      const container = containerRef.current;
      if (!container) return;
      const firstSlideIdx = allSlides.findIndex((s) => s.serviceIndex === serviceIdx);
      if (firstSlideIdx < 0) return;

      const { horizontalDistance } = metricsRef.current;
      const targetProgress =
        allSlides.length > 1 ? firstSlideIdx / Math.max(1, allSlides.length - 1) : 0;
      const containerTop =
        container.getBoundingClientRect().top + window.scrollY - STICKY_NAV_OFFSET;
      const targetScrollY = containerTop + targetProgress * horizontalDistance;
      window.scrollTo({ top: targetScrollY, behavior: 'smooth' });
    },
    [allSlides]
  );

  if (allSlides.length === 0) {
    return null;
  }

  return (
    <section
      ref={containerRef}
      id="services"
      aria-label="Our Services"
      className="relative bg-white dark:bg-slate-950"
    >
      {/* Desktop Sticky Horizontal Scroll Stage */}
      <div
        ref={stickyRef}
        style={{ top: `${STICKY_NAV_OFFSET}px`, height: `calc(100vh - ${STICKY_NAV_OFFSET}px)` }}
        className="hidden lg:sticky lg:flex lg:flex-col lg:overflow-hidden"
      >
        {/* Top Service Tab Bar */}
        <div className="w-full shrink-0 border-b border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-950">
          <div className="flex flex-wrap items-center">
            {services.map((service, idx) => {
              const isActive = activeServiceIndex === idx;
              return (
                <button
                  key={service._id || service.slug || idx}
                  type="button"
                  onClick={() => scrollToService(idx)}
                  className={`border-r border-slate-200/70 px-6 py-4 text-[11px] font-black tracking-[0.14em] transition-colors duration-300 dark:border-slate-800 ${
                    isActive
                      ? 'bg-[#b8eb34] text-slate-950'
                      : 'text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900'
                  }`}
                >
                  {service.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* Full-Bleed Edge-to-Edge Horizontal Image Track */}
        <div ref={viewportRef} className="min-h-0 flex-1 w-full overflow-hidden">
          <div
            ref={trackRef}
            className="flex h-full w-max items-stretch gap-0 will-change-transform"
          >
            {allSlides.map((slide) => (
              <Link
                key={slide.id}
                href={`/services#${slide.serviceId}`}
                className="block h-full shrink-0"
              >
                <ServiceImageCard
                  slide={slide}
                  sizes="(max-width: 1280px) 42vw, 38vw"
                  className="h-full w-[42vw] min-w-[360px] max-w-[560px]"
                />
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Clean Grid */}
      <div className="px-4 py-16 sm:px-6 lg:hidden">
        <div className="mx-auto max-w-4xl">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold tracking-[0.26em] text-[#207BFF] dark:text-[#4EA5FF]">
                Capabilities
              </p>
              <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900 dark:text-white">
                Our Services
              </h2>
            </div>

            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-[0.14em] text-[#207BFF] dark:text-[#4EA5FF]"
            >
              <span>All Services</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {allSlides.slice(0, 6).map((slide) => (
              <Link key={slide.id} href={`/services#${slide.serviceId}`}>
                <ServiceImageCard
                  slide={slide}
                  sizes="(max-width: 640px) 100vw, 50vw"
                  className="aspect-[4/3] w-full rounded-2xl"
                />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

