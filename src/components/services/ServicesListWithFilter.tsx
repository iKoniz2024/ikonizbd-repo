'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';
import { Magnet } from '@/components/motion/Magnet';
import type { SerializedService } from '@/lib/cms';
import type { PageGalleryImage } from '@/lib/page-galleries';

const EASE = [0.32, 0.72, 0, 1] as const;
const VIEWPORT = { once: false, amount: 0.12 } as const;

interface ExpandableServiceItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  imageUrl: string;
  highlights: string[];
  meta: string;
}

function isRemoteMedia(url?: string) {
  return Boolean(url && (url.startsWith('http://') || url.startsWith('https://')));
}

export function ServicesListWithFilter({
  services,
  galleryImages = [],
  showSectionIntro = true,
  showAllHref,
}: {
  services: SerializedService[];
  galleryImages?: PageGalleryImage[];
  showSectionIntro?: boolean;
  showAllHref?: string;
}) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [mobileActiveIndex, setMobileActiveIndex] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);

  const items: ExpandableServiceItem[] = useMemo(() => {
    return services.map((service, index) => {
      const imageUrl =
        service.afterImage?.trim() ||
        service.gallery?.[0]?.trim() ||
        service.beforeImage?.trim() ||
        galleryImages[index % Math.max(galleryImages.length, 1)]?.url?.trim() ||
        '';

      const highlights = (service.features || []).filter(Boolean).slice(0, 4);
      const meta = [service.startingPrice, service.turnaround].filter(Boolean).join(' · ');

      return {
        id: service._id || service.slug || `service-${index}`,
        slug: service.slug || service._id || '',
        title: service.title,
        description: service.shortDesc || service.fullDesc || '',
        imageUrl,
        highlights,
        meta,
      };
    });
  }, [services, galleryImages]);

  if (items.length === 0) {
    return null;
  }

  const hasMore = items.length > 6;
  const displayedItems = showAllHref
    ? items.slice(0, 6)
    : expanded
      ? items
      : items.slice(0, 6);

  return (
    <section
      id="services"
      aria-label="Our Services"
      className="relative overflow-hidden bg-[#F5F7FA] pt-16 pb-4 sm:pt-20 lg:pt-24 dark:bg-slate-950"
    >
      {showSectionIntro && (
        <div className="mx-auto mb-10 max-w-3xl px-4 text-center sm:px-6 lg:mb-12 lg:px-8">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.55, ease: EASE }}
            className="font-badge text-[#207BFF] dark:text-[#4EA5FF]"
          >
            Capabilities
          </motion.p>

          <motion.h2
            initial={{ opacity: 0, y: 20, filter: 'blur(4px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={VIEWPORT}
            transition={{ duration: 0.65, delay: 0.06, ease: EASE }}
            className="mt-2.5 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-[42px] dark:text-white"
          >
            Our Services
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.6, delay: 0.12, ease: EASE }}
            className="mx-auto mt-3.5 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300"
          >
            Post-production services built for your workflow, from catalog retouching to editorial finishing.
          </motion.p>

          <motion.div
            aria-hidden="true"
            initial={{ scaleX: 0, opacity: 0 }}
            whileInView={{ scaleX: 1, opacity: 1 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.7, delay: 0.18, ease: EASE }}
            className="mx-auto mt-5 h-0.5 w-16 origin-center rounded-full bg-gradient-to-r from-[#207BFF] to-[#4EA5FF]"
          />
        </div>
      )}

      {/* Desktop Expandable Horizontal Image Cards */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={VIEWPORT}
        transition={{ duration: 0.75, ease: EASE }}
        onMouseLeave={() => setHoveredIndex(null)}
        className="hidden h-[460px] w-full overflow-hidden lg:flex xl:h-[520px]"
      >
        {displayedItems.map((item, idx) => {
          const isHovered = hoveredIndex === idx;
          const isAnyHovered = hoveredIndex !== null;

          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT}
              transition={{ duration: 0.6, delay: idx * 0.07, ease: EASE }}
              onMouseEnter={() => setHoveredIndex(idx)}
              className={`group relative h-full min-w-0 overflow-hidden bg-slate-900 transition-[flex-grow,filter,opacity] duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                idx > 0 ? 'border-l border-white/15 dark:border-slate-900/60' : ''
              } ${
                isHovered
                  ? 'flex-[1.45]'
                  : isAnyHovered
                    ? 'flex-[0.88] brightness-90'
                    : 'flex-1'
              }`}
            >
              {/* Background Image */}
              {item.imageUrl ? (
                <Image
                  src={item.imageUrl}
                  alt={item.title}
                  fill
                  priority={idx === 0}
                  loading={idx < 4 ? 'eager' : undefined}
                  sizes="(max-width: 1280px) 33vw, 28vw"
                  unoptimized={isRemoteMedia(item.imageUrl) || item.imageUrl.startsWith('/api/media')}
                  className={`object-cover transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                    isHovered ? 'scale-[1.06]' : 'scale-100'
                  }`}
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-[#0c2348] to-[#081730]" />
              )}

              {/* Gradient Overlay */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
                  isHovered
                    ? 'bg-gradient-to-t from-slate-950/95 via-slate-950/75 to-slate-950/45 opacity-100'
                    : 'bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-slate-950/25 opacity-100'
                }`}
              />

              {/* Top Row: Index Badge */}
              <div className="relative z-10 flex items-center p-6">
                <span
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-black tabular-nums transition-all duration-500 ${
                    isHovered
                      ? 'bg-[#4EA5FF] text-slate-950 shadow-lg shadow-[#4EA5FF]/30'
                      : 'border border-white/30 bg-white/10 text-white backdrop-blur-md'
                  }`}
                >
                  {String(idx + 1).padStart(2, '0')}
                </span>
              </div>

              {/* Bottom Content Area */}
              <div className="absolute inset-x-0 bottom-0 z-10 p-6 xl:p-8">
                <h3
                  className={`font-black leading-[1.02] tracking-tight text-white transition-all duration-500 ${
                    isHovered
                      ? 'text-2xl xl:text-3xl'
                      : 'text-xl xl:text-2xl text-white/90'
                  }`}
                >
                  {item.title}
                </h3>

                {/* Expanded Details Revealed Smoothly on Hover */}
                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                    isHovered ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    {item.description && (
                      <p className="mt-3 max-w-md line-clamp-3 text-sm leading-relaxed text-slate-200">
                        {item.description}
                      </p>
                    )}

                    {item.highlights.length > 0 && (
                      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5">
                        {item.highlights.map((feature) => (
                          <span
                            key={`${item.id}-${feature}`}
                            className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#4EA5FF]"
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-[#4EA5FF]" />
                            <span>{feature}</span>
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-5 flex items-center justify-between gap-4 border-t border-white/15 pt-4">
                      <Link
                        href={item.slug ? `/services#${item.slug}` : '/services'}
                        className="group/link inline-flex items-center gap-2 text-xs font-extrabold leading-none tracking-[0.16em] text-[#4EA5FF] transition-colors hover:text-white"
                      >
                        <span>Get a Quote</span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover/link:translate-x-1.5" />
                      </Link>

                      {item.meta && (
                        <span className="text-xs font-semibold text-slate-300">
                          {item.meta}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Mobile & Tablet Interactive Cards */}
      <div className="grid gap-3 px-4 sm:grid-cols-2 sm:px-6 lg:hidden">
        {displayedItems.map((item, idx) => {
          const isExpanded = mobileActiveIndex === idx;
          return (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 22, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: false, amount: 0.12 }}
              transition={{ duration: 0.55, delay: (idx % 2) * 0.08, ease: EASE }}
              onClick={() => setMobileActiveIndex(isExpanded ? null : idx)}
              className="group relative min-h-[280px] cursor-pointer overflow-hidden rounded-2xl bg-slate-900 shadow-md"
            >
              {item.imageUrl ? (
                <Image
                  src={item.imageUrl}
                  alt={item.title}
                  fill
                  sizes="(max-width: 640px) 100vw, 50vw"
                  unoptimized={isRemoteMedia(item.imageUrl) || item.imageUrl.startsWith('/api/media')}
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-[#0c2348] to-[#081730]" />
              )}

              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
                  isExpanded
                    ? 'bg-gradient-to-t from-slate-950/95 via-slate-950/75 to-slate-950/40'
                    : 'bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-slate-950/25'
                }`}
              />

              <div className="relative z-10 flex items-center justify-between p-4">
                <span
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-black tabular-nums ${
                    isExpanded
                      ? 'bg-[#4EA5FF] text-slate-950'
                      : 'border border-white/30 bg-white/10 text-white backdrop-blur-md'
                  }`}
                >
                  {String(idx + 1).padStart(2, '0')}
                </span>
              </div>

              <div className="relative z-10 mt-20 p-5">
                <h3 className="text-xl font-black leading-tight tracking-tight text-white">
                  {item.title}
                </h3>

                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ${
                    isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    {item.description && (
                      <p className="mt-2 text-xs leading-relaxed text-slate-200">
                        {item.description}
                      </p>
                    )}
                    {item.highlights.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {item.highlights.map((feature) => (
                          <span
                            key={`${item.id}-m-${feature}`}
                            className="inline-flex items-center gap-1 text-[10px] font-bold tracking-wider text-[#4EA5FF]"
                          >
                            <span className="h-1 w-1 rounded-full bg-[#4EA5FF]" />
                            <span>{feature}</span>
                          </span>
                        ))}
                      </div>
                    )}
                    <Link
                      href={item.slug ? `/services#${item.slug}` : '/services'}
                      onClick={(e) => e.stopPropagation()}
                      className="group/link mt-4 inline-flex items-center gap-1.5 text-[11px] font-extrabold leading-none tracking-wider text-[#4EA5FF] transition-colors hover:text-white"
                    >
                      <span>Get a Quote</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover/link:translate-x-1" />
                    </Link>
                  </div>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>

      {hasMore && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT}
          transition={{ duration: 0.5, ease: EASE }}
          className="mt-10 pb-8 flex justify-center"
        >
          <Magnet strength={0.25}>
            {showAllHref ? (
              <Link
                href={showAllHref}
                className="inline-flex items-center gap-2 rounded-full bg-[#207BFF] px-7 py-3 text-xs font-bold tracking-wider text-white shadow-md shadow-[#207BFF]/25 transition-all duration-300 hover:scale-[1.03] hover:bg-[#4EA5FF] active:scale-[0.98] sm:text-sm"
              >
                <span>Show All</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-full bg-[#207BFF] px-7 py-3 text-xs font-bold tracking-wider text-white shadow-md shadow-[#207BFF]/25 transition-all duration-300 hover:scale-[1.03] hover:bg-[#4EA5FF] active:scale-[0.98] cursor-pointer sm:text-sm"
              >
                <span>{expanded ? 'Show Less' : 'Show More'}</span>
                {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>
            )}
          </Magnet>
        </motion.div>
      )}
    </section>
  );
}
