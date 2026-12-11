'use client';

import React, { useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowUpRight, Clock, Layers, X } from 'lucide-react';
import type { SerializedProject } from '@/lib/cms';

const EASE = [0.32, 0.72, 0, 1] as const;
const VIEWPORT = { once: false, amount: 0.12 } as const;

const ASPECT_RHYTHM = [
  'aspect-[4/5]',
  'aspect-[4/3]',
  'aspect-[3/4]',
  'aspect-[1/1]',
  'aspect-[5/4]',
  'aspect-[4/5]',
] as const;

function isRemoteMedia(url?: string) {
  return Boolean(url && (url.startsWith('http://') || url.startsWith('https://')));
}

function getProjectCoverImage(project: SerializedProject): string {
  return (
    project.afterImage?.trim() ||
    project.gallery?.[0]?.trim() ||
    project.beforeImage?.trim() ||
    ''
  );
}

interface IndexedProject {
  project: SerializedProject;
  coverUrl: string;
  aspectClass: string;
  index: number;
}

function MasonryProjectCard({
  item,
  onSelect,
}: {
  item: IndexedProject;
  onSelect: (project: SerializedProject) => void;
}) {
  const { project, coverUrl, aspectClass, index } = item;
  const metaLine = [project.clientType, project.turnaroundTime].filter(Boolean).join(' · ');

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 28, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={VIEWPORT}
      transition={{ duration: 0.7, delay: (index % 3) * 0.08, ease: EASE }}
      className="group cursor-pointer"
      onClick={() => onSelect(project)}
    >
      {/* Image Frame */}
      <div
        className={`relative w-full overflow-hidden rounded-2xl bg-[#F5F7FA] shadow-[0_20px_50px_-28px_rgba(15,23,42,0.22)] ring-1 ring-slate-900/5 transition-shadow duration-500 group-hover:shadow-[0_28px_64px_-24px_rgba(32,123,255,0.28)] dark:bg-slate-900 dark:ring-white/10 ${aspectClass}`}
      >
        {coverUrl ? (
          <Image
            src={coverUrl}
            alt={project.title}
            fill
            priority={item.index === 0}
            loading={item.index < 3 ? 'eager' : undefined}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            unoptimized={isRemoteMedia(coverUrl) || coverUrl.startsWith('/api/media')}
            className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-[1.06]"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#F5F7FA] via-white to-[#4EA5FF]/15 dark:from-slate-800 dark:via-slate-900 dark:to-[#0c2348]" />
        )}

        {/* Hover Reveal Overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent opacity-0 transition-opacity duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:opacity-100"
        />

        {/* Top-Right View Indicator */}
        <div className="absolute right-4 top-4 z-10 inline-flex h-9 w-9 translate-y-1 items-center justify-center rounded-full border border-white/30 bg-slate-950/50 text-white opacity-0 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight className="h-4 w-4" />
        </div>

        {/* Hover Details */}
        <div className="absolute inset-x-0 bottom-0 z-10 translate-y-3 p-5 opacity-0 transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-y-0 group-hover:opacity-100 sm:p-6">
          {project.description && (
            <p className="line-clamp-2 text-xs leading-relaxed text-slate-200 sm:text-sm">
              {project.description}
            </p>
          )}
          {metaLine && (
            <p className="mt-2 text-[11px] font-bold tracking-[0.14em] text-[#4EA5FF]">
              {metaLine}
            </p>
          )}
          {project.tags && project.tags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {project.tags.slice(0, 3).map((tag) => (
                <span
                  key={`${project._id}-${tag}`}
                  className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-white backdrop-blur-xs"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Clean Editorial Caption Below Image */}
      <div className="mt-3.5 flex items-baseline justify-between gap-4 px-0.5">
        <h3 className="truncate text-sm font-black tracking-wide text-slate-900 transition-colors duration-300 group-hover:text-[#207BFF] dark:text-white dark:group-hover:text-[#4EA5FF]">
          {project.title}
        </h3>
        {project.category && (
          <span className="shrink-0 text-[11px] font-semibold tracking-[0.16em] text-slate-400 dark:text-slate-500">
            {project.category}
          </span>
        )}
      </div>
    </motion.article>
  );
}

export function PortfolioClientView({
  projects,
}: {
  projects: SerializedProject[];
}) {
  const gridContainerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: gridContainerRef,
    offset: ['start end', 'end start'],
  });

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 165,
    damping: 26,
    mass: 0.25,
  });

  // Strong column parallax for editorial depth on desktop
  const middleColY = useTransform(smoothScroll, [0, 1], [180, -180]);
  const rightColY = useTransform(smoothScroll, [0, 1], [-160, 160]);

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeProject, setActiveProject] = useState<SerializedProject | null>(null);
  const [showBefore, setShowBefore] = useState(false);

  const [expanded, setExpanded] = useState(false);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(projects.map((p) => p.category?.trim()).filter(Boolean))
    ) as string[];
    return ['All', ...unique];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'All') return projects;
    return projects.filter(
      (p) => p.category?.trim().toLowerCase() === selectedCategory.toLowerCase()
    );
  }, [projects, selectedCategory]);

  const hasMore = filteredProjects.length > 6;
  const displayedProjects = expanded ? filteredProjects : filteredProjects.slice(0, 6);

  const indexedItems: IndexedProject[] = useMemo(() => {
    return displayedProjects.map((project, index) => ({
      project,
      coverUrl: getProjectCoverImage(project),
      aspectClass: ASPECT_RHYTHM[index % ASPECT_RHYTHM.length],
      index,
    }));
  }, [displayedProjects]);

  // Split items across 3 asymmetric columns for desktop editorial masonry
  const columns = useMemo(() => {
    const col1: IndexedProject[] = [];
    const col2: IndexedProject[] = [];
    const col3: IndexedProject[] = [];
    indexedItems.forEach((item, idx) => {
      if (idx % 3 === 0) col1.push(item);
      else if (idx % 3 === 1) col2.push(item);
      else col3.push(item);
    });
    return [col1, col2, col3];
  }, [indexedItems]);

  const openProjectModal = (project: SerializedProject) => {
    setShowBefore(false);
    setActiveProject(project);
  };

  if (projects.length === 0) {
    return (
      <section className="mx-auto max-w-3xl px-3.5 sm:px-6 py-20 sm:py-24 text-center">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          Portfolio projects are being updated
        </h2>
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
          Please check back soon to see our latest work.
        </p>
      </section>
    );
  }

  const activeBefore = activeProject?.beforeImage?.trim();
  const activeAfter =
    activeProject?.afterImage?.trim() || activeProject?.gallery?.[0]?.trim() || '';
  const modalImage =
    showBefore && activeBefore ? activeBefore : activeAfter || activeBefore || '';

  return (
    <section
      aria-label="Portfolio Showcase"
      className="relative bg-white px-3 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24 dark:bg-slate-950"
    >
      <div className="mx-auto max-w-7xl">
        {/* Minimal Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 pb-6 dark:border-slate-800/80">
          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="flex flex-wrap items-center gap-2"
          >
            {categories.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setSelectedCategory(category);
                    setExpanded(false);
                  }}
                  className={`relative rounded-full px-4 py-2 text-xs font-bold tracking-[0.14em] transition-colors duration-300 ${
                    isActive
                      ? 'text-white dark:text-slate-950'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="portfolio-filter-pill"
                      transition={{ type: 'spring', stiffness: 340, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-slate-950 dark:bg-white"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              );
            })}
          </div>

          <p className="text-xs font-bold tracking-[0.18em] text-slate-400 tabular-nums dark:text-slate-500">
            {String(filteredProjects.length).padStart(2, '0')} Projects
          </p>
        </div>

        {/* Desktop Asymmetric 3-Column Editorial Masonry with Subtle Parallax */}
        <div ref={gridContainerRef} className="mt-12 hidden lg:grid lg:grid-cols-3 lg:gap-10 xl:gap-12">
          {/* Column 1 */}
          <div className="space-y-12 xl:space-y-14">
            {columns[0].map((item) => (
              <MasonryProjectCard
                key={item.project._id}
                item={item}
                onSelect={openProjectModal}
              />
            ))}
          </div>

          {/* Column 2 (Staggered downward + subtle parallax) */}
          <motion.div style={{ y: middleColY }} className="space-y-12 pt-20 xl:space-y-14">
            {columns[1].map((item) => (
              <MasonryProjectCard
                key={item.project._id}
                item={item}
                onSelect={openProjectModal}
              />
            ))}
          </motion.div>

          {/* Column 3 (Slight offset + counter-parallax) */}
          <motion.div style={{ y: rightColY }} className="space-y-12 pt-8 xl:space-y-14">
            {columns[2].map((item) => (
              <MasonryProjectCard
                key={item.project._id}
                item={item}
                onSelect={openProjectModal}
              />
            ))}
          </motion.div>
        </div>

        {/* Mobile & Tablet Responsive Grid */}
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:hidden">
          {indexedItems.map((item) => (
            <MasonryProjectCard
              key={item.project._id}
              item={item}
              onSelect={openProjectModal}
            />
          ))}
        </div>

        {hasMore && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.5, ease: EASE }}
            className="mt-12 flex justify-center"
          >
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-full bg-[#207BFF] px-7 py-3 text-xs font-bold tracking-wider text-white shadow-md shadow-[#207BFF]/25 transition-all duration-300 hover:scale-[1.03] hover:bg-[#4EA5FF] active:scale-[0.98] cursor-pointer sm:text-sm"
            >
              <span>{expanded ? 'Show Less' : 'Show More'}</span>
            </button>
          </motion.div>
        )}
      </div>

      {/* Project Quick-View Lightbox Modal */}
      <AnimatePresence>
        {activeProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={{ duration: 0.35, ease: EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative grid w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-200/20 bg-white shadow-2xl md:grid-cols-12 dark:border-slate-800 dark:bg-slate-900"
            >
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label="Close project details"
                className="absolute right-4 top-4 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-950/70 text-white backdrop-blur-md transition-colors hover:bg-[#207BFF]"
              >
                <X className="h-4 w-4" />
              </button>

              {/* Modal Image */}
              <div className="relative aspect-[4/3] bg-[#F5F7FA] md:col-span-7 md:aspect-auto md:min-h-[420px] dark:bg-slate-950">
                {modalImage && (
                  <Image
                    src={modalImage}
                    alt={activeProject.title}
                    fill
                    loading="eager"
                    sizes="(max-width: 768px) 100vw, 55vw"
                    unoptimized={isRemoteMedia(modalImage) || modalImage.startsWith('/api/media')}
                    className="object-cover"
                  />
                )}

                {activeBefore && activeAfter && activeBefore !== activeAfter && (
                  <div className="absolute bottom-4 left-4 z-10 inline-flex rounded-full border border-white/25 bg-slate-950/70 p-1 backdrop-blur-md">
                    <button
                      type="button"
                      onClick={() => setShowBefore(false)}
                      className={`rounded-full px-3.5 py-1 text-[11px] font-bold tracking-wider transition-colors ${
                        !showBefore ? 'bg-[#207BFF] text-white' : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      After
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowBefore(true)}
                      className={`rounded-full px-3.5 py-1 text-[11px] font-bold tracking-wider transition-colors ${
                        showBefore ? 'bg-[#207BFF] text-white' : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      Before
                    </button>
                  </div>
                )}
              </div>

              {/* Modal Details */}
              <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-5">
                <div>
                  {activeProject.category && (
                    <span className="text-[11px] font-bold tracking-[0.2em] text-[#207BFF] dark:text-[#4EA5FF]">
                      {activeProject.category}
                    </span>
                  )}
                  <h3 className="mt-2 text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                    {activeProject.title}
                  </h3>
                  {activeProject.description && (
                    <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {activeProject.description}
                    </p>
                  )}

                  <div className="mt-6 space-y-2.5 border-t border-slate-200/80 pt-5 text-xs dark:border-slate-800">
                    {activeProject.clientType && (
                      <p className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                        <Layers className="h-3.5 w-3.5 text-[#207BFF] dark:text-[#4EA5FF]" />
                        <span className="font-bold text-slate-800 dark:text-slate-100">Client:</span>
                        <span>{activeProject.clientType}</span>
                      </p>
                    )}
                    {activeProject.turnaroundTime && (
                      <p className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                        <Clock className="h-3.5 w-3.5 text-[#207BFF] dark:text-[#4EA5FF]" />
                        <span className="font-bold text-slate-800 dark:text-slate-100">Turnaround:</span>
                        <span>{activeProject.turnaroundTime}</span>
                      </p>
                    )}
                    {activeProject.metrics && (
                      <p className="text-slate-600 dark:text-slate-300">
                        <span className="font-bold text-slate-800 dark:text-slate-100">Deliverables: </span>
                        {activeProject.metrics}
                      </p>
                    )}
                  </div>
                </div>

                {activeProject.tags && activeProject.tags.length > 0 && (
                  <div className="mt-6 flex flex-wrap gap-1.5">
                    {activeProject.tags.map((tag) => (
                      <span
                        key={`modal-${tag}`}
                        className="rounded-full bg-[#F5F7FA] px-3 py-1 text-[10px] font-bold tracking-wider text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
