'use client';

import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import type { SerializedProject } from '@/lib/cms';
import type { PageGalleryImage } from '@/lib/page-galleries';

interface ShowcaseCard {
  id: string;
  url: string;
  title: string;
  category?: string;
}

function buildShowcaseCards(
  projects: SerializedProject[],
  galleryImages: PageGalleryImage[]
): ShowcaseCard[] {
  const seen = new Set<string>();
  const cards: ShowcaseCard[] = [];

  const pushCard = (url: string | undefined, title: string, category?: string) => {
    const clean = url?.trim();
    if (!clean || seen.has(clean)) return;
    seen.add(clean);
    cards.push({
      id: `${cards.length}-${clean}`,
      url: clean,
      title,
      category,
    });
  };

  for (const project of projects) {
    pushCard(project.afterImage, project.title, project.category);
    for (const img of project.gallery || []) {
      pushCard(img, project.title, project.category);
    }
    pushCard(project.beforeImage, project.title, project.category);
  }

  for (const gImg of galleryImages) {
    pushCard(gImg.url, gImg.title || 'Portfolio Project');
  }

  return cards;
}

function padColumn(items: ShowcaseCard[], minItems = 4): ShowcaseCard[] {
  if (items.length === 0) return [];
  const filled: ShowcaseCard[] = [];
  let cursor = 0;
  while (filled.length < minItems) {
    const src = items[cursor % items.length];
    filled.push({ ...src, id: `${src.id}-pad-${cursor}` });
    cursor += 1;
  }
  return filled;
}

const STICKY_NAV_OFFSET = 74;

function StickyTwoColumnShowcase({
  projects,
  totalCount: _totalCount,
  galleryImages = [],
  aboutGallery = [],
  subtitle,
}: {
  projects: SerializedProject[];
  totalCount?: number;
  galleryImages?: PageGalleryImage[];
  aboutGallery?: PageGalleryImage[];
  subtitle?: string;
}) {
  const containerRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const galleryGridRef = useRef<HTMLDivElement>(null);
  const leftColRef = useRef<HTMLDivElement>(null);
  const rightColRef = useRef<HTMLDivElement>(null);
  const textGroupRef = useRef<HTMLDivElement>(null);
  const eyebrowRef = useRef<HTMLParagraphElement>(null);
  const revealRef = useRef<HTMLDivElement>(null);
  const circleOverlayRef = useRef<HTMLDivElement>(null);

  const metricsRef = useRef({
    leftTravel: 260,
    rightTravel: 260,
    textShiftX: 0,
    scrollDistance: 2400,
  });
  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const animFrameRef = useRef(0);

  const allCards = useMemo(
    () => buildShowcaseCards(projects, galleryImages),
    [projects, galleryImages]
  );

  const { leftCards, rightCards } = useMemo(() => {
    const leftPool = allCards.filter((_, idx) => idx % 2 === 0);
    const rightPool = allCards.filter((_, idx) => idx % 2 === 1);
    return {
      leftCards: padColumn(leftPool.length > 0 ? leftPool : allCards, 4),
      rightCards: padColumn(rightPool.length > 0 ? rightPool : allCards, 4),
    };
  }, [allCards]);

  const categoriesLine = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category).filter(Boolean))).slice(0, 4);
    return unique.join(' · ');
  }, [projects]);

  const resolvedSubtitle =
    subtitle?.trim() ||
    projects[0]?.description?.trim() ||
    '';

  const applyTransforms = useCallback((progress: number) => {
    const { leftTravel, rightTravel, textShiftX } = metricsRef.current;

    if (leftColRef.current) {
      // Left column moves downward on scroll (-leftTravel -> 0)
      const colProgress = Math.min(1, progress / 0.45);
      const leftY = -leftTravel + colProgress * leftTravel;
      leftColRef.current.style.transform = `translate3d(0, ${leftY}px, 0)`;
    }

    if (rightColRef.current) {
      // Right column moves upward on scroll (0 -> -rightTravel)
      const colProgress = Math.min(1, progress / 0.45);
      const rightY = -colProgress * rightTravel;
      rightColRef.current.style.transform = `translate3d(0, ${rightY}px, 0)`;
    }

    if (textGroupRef.current) {
      const textProgress = Math.min(1, progress / 0.4);
      const shiftX = textProgress * textShiftX;
      textGroupRef.current.style.transform = `translate3d(${shiftX}px, 0, 0)`;
    }

    const rawReveal = Math.min(1, Math.max(0, (progress - 0.06) / 0.24));
    const revealProgress = 1 - Math.pow(1 - rawReveal, 3);
    const revealDistance = Math.max(140, textShiftX + 120);
    const revealOffsetX = (1 - revealProgress) * revealDistance;

    if (eyebrowRef.current) {
      eyebrowRef.current.style.opacity = revealProgress.toFixed(3);
      eyebrowRef.current.style.transform = `translate3d(${revealOffsetX}px, 0, 0)`;
    }

    if (revealRef.current) {
      revealRef.current.style.opacity = revealProgress.toFixed(3);
      revealRef.current.style.transform = `translate3d(${revealOffsetX}px, 0, 0)`;
    }

    if (circleOverlayRef.current) {
      // Directly scroll-controlled circular reveal: reaches full-viewport (75%) right at progress = 1.0
      // so sticky pinning releases immediately with zero dead scroll afterward
      const rawCircle = Math.min(1, Math.max(0, (progress - 0.25) / 0.75));
      const easedCircle = rawCircle * rawCircle * (3 - 2 * rawCircle);
      const radius = easedCircle * 75;
      circleOverlayRef.current.style.clipPath = `circle(${radius.toFixed(2)}% at 50% 50%)`;
      circleOverlayRef.current.style.pointerEvents = rawCircle > 0.65 ? 'auto' : 'none';
    }
  }, []);

  const updateScroll = useCallback(
    (immediate = false) => {
      const container = containerRef.current;
      const sticky = stickyRef.current;
      if (!container || !sticky) return;

      const maxScroll = Math.max(1, container.offsetHeight - sticky.offsetHeight);
      const rect = container.getBoundingClientRect();
      const scrolled = Math.min(maxScroll, Math.max(0, STICKY_NAV_OFFSET - rect.top));
      const progress = scrolled / maxScroll;
      targetProgressRef.current = progress;

      if (immediate) {
        if (animFrameRef.current) {
          window.cancelAnimationFrame(animFrameRef.current);
          animFrameRef.current = 0;
        }
        currentProgressRef.current = progress;
        applyTransforms(progress);
        return;
      }

      if (!animFrameRef.current) {
        const step = () => {
          const target = targetProgressRef.current;
          const current = currentProgressRef.current;
          const diff = target - current;

          if (Math.abs(diff) < 0.0004) {
            currentProgressRef.current = target;
            applyTransforms(target);
            animFrameRef.current = 0;
            return;
          }

          const next = current + diff * 0.14;
          currentProgressRef.current = next;
          applyTransforms(next);
          animFrameRef.current = window.requestAnimationFrame(step);
        };
        animFrameRef.current = window.requestAnimationFrame(step);
      }
    },
    [applyTransforms]
  );

  const measureLayout = useCallback(() => {
    const container = containerRef.current;
    const sticky = stickyRef.current;
    const stage = stageRef.current;
    const leftCol = leftColRef.current;
    const rightCol = rightColRef.current;
    if (!container || !sticky || !stage) return;

    const stageHeight = stage.clientHeight;
    const leftHeight = leftCol?.scrollHeight ?? stageHeight;
    const rightHeight = rightCol?.scrollHeight ?? stageHeight;

    const leftTravel = Math.max(180, leftHeight - stageHeight);
    const rightTravel = Math.max(180, rightHeight - stageHeight);
    const isDesktop = window.innerWidth >= 1024;

    let textShiftX = 0;
    if (isDesktop && galleryGridRef.current && textGroupRef.current) {
      const stageRect = stage.getBoundingClientRect();
      const gridRect = galleryGridRef.current.getBoundingClientRect();
      const textWidth = textGroupRef.current.offsetWidth;
      // Reset transform temporarily to read base offsetLeft accurately
      const prevTransform = textGroupRef.current.style.transform;
      textGroupRef.current.style.transform = 'translate3d(0px, 0px, 0px)';
      const baseLeft = textGroupRef.current.getBoundingClientRect().left - stageRect.left;
      textGroupRef.current.style.transform = prevTransform;

      const gridRight = gridRect.right - stageRect.left;
      const maxAllowedLeft = Math.max(0, stage.clientWidth - textWidth - 28);
      // End with the left portion of the giant headline overlapping the 2nd column
      // while the right side & CTA sit cleanly in the right space.
      const targetLeft = Math.min(maxAllowedLeft, gridRight - textWidth * 0.36);
      textShiftX = Math.max(0, targetLeft - baseLeft);
    }

    // ~4-5 scroll steps total to complete gallery + circular reveal, then release immediately
    const scrollDistance = Math.max(760, Math.min(1050, Math.round(window.innerHeight * 1.15)));

    metricsRef.current = { leftTravel, rightTravel, textShiftX, scrollDistance };
    container.style.height = `${sticky.offsetHeight + scrollDistance}px`;

    updateScroll(true);
  }, [updateScroll]);

  useEffect(() => {
    measureLayout();

    const onScroll = () => {
      updateScroll(false);
    };

    const resizeObserver = new ResizeObserver(() => {
      measureLayout();
    });
    if (stageRef.current) resizeObserver.observe(stageRef.current);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measureLayout, { passive: true });

    return () => {
      if (animFrameRef.current) window.cancelAnimationFrame(animFrameRef.current);
      resizeObserver.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measureLayout);
    };
  }, [measureLayout, updateScroll]);

  if (allCards.length === 0) return null;

  const featureCard = allCards[1] || allCards[0];
  const revealGalleryItem = aboutGallery[1] || aboutGallery[0];
  const revealImageUrl = revealGalleryItem?.url || featureCard?.url || '';
  const revealImageAlt = revealGalleryItem?.title || featureCard?.title || 'Ikoniz studio showcase';

  return (
    <section
      ref={containerRef}
      aria-label="Selected project gallery"
      className="relative bg-white dark:bg-slate-950"
    >
      <div
        ref={stickyRef}
        className="sticky top-[74px] z-20 overflow-hidden bg-white dark:bg-slate-950"
      >
        <div
          ref={stageRef}
          className="relative mx-auto h-[600px] sm:h-[680px] lg:h-[min(calc(100vh-88px),760px)] lg:min-h-[540px] max-w-[1520px] overflow-hidden px-4 sm:px-8 lg:px-10"
        >
          {/* Two-Column Opposite-Scroll Gallery on the Left */}
          <div
            ref={galleryGridRef}
            className="grid h-full grid-cols-2 gap-4 sm:gap-7 lg:w-[66%]"
          >
            {/* Left Column (moves downward on scroll) */}
            <div className="relative h-full overflow-hidden">
              <div ref={leftColRef} className="flex flex-col gap-5 sm:gap-7 will-change-transform">
                {leftCards.map((card) => (
                  <figure
                    key={`left-${card.id}`}
                    className="relative aspect-[3/4] w-full shrink-0 overflow-hidden rounded-2xl bg-slate-100 shadow-lg dark:bg-slate-900"
                  >
                    <Image
                      src={card.url}
                      alt={card.title}
                      fill
                      loading="eager"
                      sizes="(max-width: 768px) 48vw, 33vw"
                      unoptimized={card.url.startsWith('/api/media')}
                      className="object-cover"
                    />
                  </figure>
                ))}
              </div>
            </div>

            {/* Right Column (moves upward on scroll) */}
            <div className="relative h-full overflow-hidden">
              <div ref={rightColRef} className="flex flex-col gap-5 sm:gap-7 will-change-transform">
                {rightCards.map((card) => (
                  <figure
                    key={`right-${card.id}`}
                    className="relative aspect-[3/4] w-full shrink-0 overflow-hidden rounded-2xl bg-slate-100 shadow-lg dark:bg-slate-900"
                  >
                    <Image
                      src={card.url}
                      alt={card.title}
                      fill
                      loading="eager"
                      sizes="(max-width: 768px) 48vw, 33vw"
                      unoptimized={card.url.startsWith('/api/media')}
                      className="object-cover"
                    />
                  </figure>
                ))}
              </div>
            </div>
          </div>

          {/* Overlapping Giant Editorial Typography */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-3.5 sm:px-6 lg:justify-start lg:pl-[18%]">
            <div
              ref={textGroupRef}
              className="pointer-events-auto max-w-4xl rounded-2xl bg-white/85 p-4 sm:p-5 text-center backdrop-blur-xs dark:bg-slate-950/85 lg:bg-transparent lg:p-0 lg:text-right lg:backdrop-blur-none will-change-transform"
            >
              <p
                ref={eyebrowRef}
                className="mb-3 text-xs font-extrabold tracking-[0.34em] text-[#207BFF] dark:text-[#4EA5FF] opacity-0 will-change-transform sm:text-sm"
              >
                Studio Archive · {projects.length} {projects.length === 1 ? 'Project' : 'Projects'}
              </p>

              <h2
                style={{
                  WebkitTextStroke: '2.5px currentColor',
                  paintOrder: 'stroke fill',
                }}
                className="font-heading font-black leading-[0.86] tracking-[-0.03em] text-slate-950 dark:text-white"
              >
                <span className="block font-black text-5xl sm:text-8xl lg:text-[6rem] xl:text-[8.25rem] 2xl:text-[9rem]">
                  Selected
                </span>
                <span className="block font-black text-4xl sm:text-7xl lg:text-[4.85rem] xl:text-[6.5rem] 2xl:text-[7.25rem]">
                  Project
                </span>
                <span className="block font-black text-3xl italic text-[#207BFF] dark:text-[#4EA5FF] sm:text-6xl lg:text-[4rem] xl:text-[5.25rem] 2xl:text-[5.75rem]">
                  Gallery.
                </span>
              </h2>

              <div
                ref={revealRef}
                className="mt-5 space-y-4 opacity-0 will-change-transform"
              >
                {/* {resolvedSubtitle && (
                  <p className="mx-auto max-w-lg text-base font-semibold leading-relaxed text-slate-800 dark:text-slate-200 sm:text-lg lg:ml-auto lg:mr-0">
                    {resolvedSubtitle}
                  </p>
                )}

                {categoriesLine && (
                  <p className="text-[11px] font-extrabold tracking-[0.26em] text-[#207BFF] dark:text-[#4EA5FF] sm:text-xs">
                    — {categoriesLine}
                  </p>
                )} */}

                <div className="flex justify-center pt-1.5 lg:justify-end">
                  <Link
                    href="/portfolio"
                    className="inline-flex items-center gap-2 rounded-full bg-[#207BFF] px-9 py-4 text-xs font-extrabold tracking-[0.18em] text-white shadow-md transition-all hover:scale-[1.03] hover:bg-[#4EA5FF] dark:bg-[#4EA5FF] dark:text-slate-950 dark:hover:bg-[#207BFF] dark:hover:text-white sm:text-sm"
                  >
                    <span>Explore More</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll-Controlled Full-Viewport Circular Reveal */}
        <div
          ref={circleOverlayRef}
          style={{ clipPath: 'circle(0% at 50% 50%)' }}
          className="pointer-events-none absolute inset-0 z-30 grid grid-cols-1 lg:grid-cols-2 bg-[#0B3B2E] will-change-[clip-path]"
        >
          {/* Left Editorial Panel for Ikoniz.com */}
          <div className="flex flex-col justify-center bg-gradient-to-br from-[#0B3B2E] to-[#115E48] px-8 py-12 sm:px-14 lg:px-16">
            <p className="font-badge text-[#F3D27A]">
              Explore Ikoniz.com
            </p>
            <h3 className="mt-4 font-heading text-3xl font-extrabold tracking-tight text-[#FAF7F2] sm:text-4xl lg:text-5xl lg:leading-[1.1]">
              Discover our full digital &amp; creative studio.
            </h3>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#FAF7F2]/85 sm:text-base">
              Beyond photo retouching, explore our web development, software engineering, branding, and digital growth solutions at ikoniz.com.
            </p>
            <div className="mt-8">
              <a
                href="https://ikoniz.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 rounded-full bg-[#F3D27A] px-7 py-3.5 text-xs font-extrabold tracking-[0.14em] text-[#0B3B2E] shadow-lg transition-all duration-300 hover:scale-[1.03] hover:bg-[#FAF7F2] sm:text-sm"
              >
                <span>Visit Ikoniz.com</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Right Full-Bleed About CMS Gallery Image */}
          <div className="relative hidden h-full w-full overflow-hidden bg-[#FAF7F2] lg:block">
            {revealImageUrl && (
              <Image
                src={revealImageUrl}
                alt={revealImageAlt}
                fill
                loading="eager"
                sizes="50vw"
                unoptimized={revealImageUrl.startsWith('/api/media')}
                className="object-cover"
              />
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B3B2E]/25 via-transparent to-transparent"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export function SelectedProjectGallery({
  projects,
  totalCount,
  galleryImages = [],
  aboutGallery = [],
  title = 'Selected projects',
  subtitle = 'A selection of recent image post-production work.',
  showAllLink = false,
}: {
  projects: SerializedProject[];
  totalCount?: number;
  galleryImages?: PageGalleryImage[];
  aboutGallery?: PageGalleryImage[];
  title?: string;
  subtitle?: string;
  showAllLink?: boolean;
}) {
  if (projects.length === 0 && galleryImages.length === 0) return null;

  if (showAllLink) {
    return (
      <StickyTwoColumnShowcase
        projects={projects.slice(0, 6)}
        totalCount={totalCount}
        galleryImages={galleryImages}
        aboutGallery={aboutGallery}
        subtitle={subtitle}
      />
    );
  }

  return (
    <section className="overflow-x-clip bg-[#F5F7FA] py-20 dark:bg-slate-900">
      <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <motion.p
              initial={{ opacity: 0, y: -14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="text-xs font-bold tracking-[0.2em] text-[#207BFF] dark:text-[#4EA5FF]"
            >
              Portfolio
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 0.6, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl"
            >
              {title}
            </motion.h2>
            {subtitle && (
              <motion.p
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.2 }}
                transition={{ duration: 0.6, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                className="mt-4 max-w-2xl text-slate-600 dark:text-slate-300"
              >
                {subtitle}
              </motion.p>
            )}
          </div>
        </header>
        <div className="mt-9 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project, idx) => {
            const additionalImages = (project.gallery || []).filter((image) => image && image !== project.beforeImage && image !== project.afterImage);
            return (
              <motion.article
                key={project._id}
                initial={{ opacity: 0, y: 24, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: false, amount: 0.12 }}
                transition={{ duration: 0.55, delay: (idx % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950"
              >
                {project.beforeImage && project.afterImage ? (
                  <div className="grid grid-cols-2 gap-0.5 bg-slate-100 dark:bg-slate-900">
                    <figure className="relative aspect-[4/3]">
                      <Image src={project.beforeImage} alt={`${project.title} before`} fill loading="eager" sizes="(max-width: 768px) 100vw, 33vw" unoptimized={project.beforeImage.startsWith('/api/media')} className="object-cover" />
                      <figcaption className="absolute bottom-2 left-2 rounded-full bg-slate-950/75 px-2 py-1 text-[9px] font-bold text-white">Before</figcaption>
                    </figure>
                    <figure className="relative aspect-[4/3]">
                      <Image src={project.afterImage} alt={`${project.title} after`} fill loading="eager" sizes="(max-width: 768px) 100vw, 33vw" unoptimized={project.afterImage.startsWith('/api/media')} className="object-cover" />
                      <figcaption className="absolute bottom-2 left-2 rounded-full bg-slate-950/75 px-2 py-1 text-[9px] font-bold text-white">After</figcaption>
                    </figure>
                  </div>
                ) : (additionalImages[0] || project.afterImage || project.beforeImage) ? (
                  <div className="relative aspect-[16/9]">
                    <Image
                      src={additionalImages[0] || project.afterImage || project.beforeImage}
                      alt={project.title}
                      fill
                      loading="eager"
                      sizes="(max-width: 768px) 100vw, 33vw"
                      unoptimized={(additionalImages[0] || project.afterImage || project.beforeImage).startsWith('/api/media')}
                      className="object-cover"
                    />
                  </div>
                ) : null}
                <div className="p-6">
                  <p className="text-[10px] font-bold tracking-[0.16em] text-[#207BFF] dark:text-[#4EA5FF]">{project.category}</p>
                  <h3 className="mt-2 text-xl font-bold text-slate-900 dark:text-white">{project.title}</h3>
                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{project.description}</p>
                  {additionalImages.length > 0 && (
                    <div className="mt-4 flex gap-2 overflow-x-auto">
                      {additionalImages.map((image, index) => (
                        <div key={`${project._id}-${image}-${index}`} className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg">
                          <Image src={image} alt={`${project.title} gallery image ${index + 1}`} fill loading="eager" sizes="80px" unoptimized={image.startsWith('/api/media')} className="object-cover" />
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {(project.tags || []).map((tag) => <span key={tag} className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">{tag}</span>)}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
