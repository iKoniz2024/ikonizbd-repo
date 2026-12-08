'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { SplitText } from '@/components/motion/SplitText';
import { Depth } from '@/components/motion/Depth';
import { Magnet } from '@/components/motion/Magnet';
import { ParallaxLayer } from '@/components/motion/Parallax';

interface PageHeroProps {
  badge?: string;
  title: string;
  subtitle?: string;
  image: string;
  /** Optional extra background frames — turns the hero into a crossfade slider */
  slides?: string[];
  ctaText?: string;
  ctaLink?: string;
  onCtaClick?: () => void;
  breadcrumbs?: Array<{ label: string; href?: string }>;
  /** Per-page decorative motif (never a full background) */
  accent?: React.ReactNode;
}

const EASE = [0.32, 0.72, 0, 1] as const;

export function PageHero({
  badge,
  title,
  subtitle,
  image,
  slides,
  ctaText,
  ctaLink,
  onCtaClick,
  breadcrumbs,
  accent,
}: PageHeroProps) {
  const frames = React.useMemo(() => {
    const list = [image, ...(slides || [])].filter(Boolean);
    return Array.from(new Set(list));
  }, [image, slides]);

  const isSlider = frames.length > 1;
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (!isSlider) return;
    const id = window.setInterval(() => {
      setActive((i) => (i + 1) % frames.length);
    }, 5500);
    return () => window.clearInterval(id);
  }, [isSlider, frames.length]);

  return (
    <div className="relative w-full min-h-[460px] sm:min-h-[520px] lg:min-h-[560px] pt-24 sm:pt-28 pb-24 sm:pb-32 overflow-hidden flex items-center justify-center select-none">
      {/* Scroll-linked parallax background (single frame or crossfade slider) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <Depth offset={200} className="w-full h-[145%] -top-[22.5%] absolute">
          <motion.div
            className="relative w-full h-full"
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.5, ease: EASE }}
          >
            {frames.map((src, i) => (
              <div
                key={src}
                aria-hidden="true"
                className="absolute inset-0 bg-cover bg-center"
                style={{
                  backgroundImage: `url(${src})`,
                  opacity: i === active ? 1 : 0,
                  transform: i === active ? 'translateY(0%)' : 'translateY(2%)',
                  transition:
                    'opacity 1400ms cubic-bezier(0.32, 0.72, 0, 1), transform 5600ms cubic-bezier(0.32, 0.72, 0, 1)',
                }}
              />
            ))}
          </motion.div>
        </Depth>
      </div>

      {/* Cinematic gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-slate-950/80 pointer-events-none" />

      {/* Page-wide radial veil — decorative accent only */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.035] text-white pointer-events-none pattern-radial"
      />

      {/* Per-page motif accent */}
      {accent && (
        <ParallaxLayer
          yRange={[-160, 160]}
          xRange={[90, -90]}
          className="absolute top-20 right-4 sm:right-8 w-32 sm:w-44 opacity-[0.35] pointer-events-none hidden sm:block"
        >
          {accent}
        </ParallaxLayer>
      )}

      {/* Hero content */}
      <ParallaxLayer yRange={[-110, 120]} className="relative z-10 w-full">
      <div className="relative z-10 max-w-5xl mx-auto px-6 sm:px-10 text-center flex flex-col items-center justify-center w-full">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <motion.div
            initial={{ opacity: 0, x: -32 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.75, delay: 0.05, ease: EASE }}
          >
            <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-[11px] font-bold tracking-[0.2em] text-[#4EA5FF]">
              {breadcrumbs.map((crumb, i) => (
                <React.Fragment key={crumb.label}>
                  {i > 0 && <span className="text-white/30">/</span>}
                  {crumb.href ? (
                    <Link
                      href={crumb.href}
                      className="hover:text-white transition-colors duration-300"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="text-white/70">{crumb.label}</span>
                  )}
                </React.Fragment>
              ))}
            </nav>
          </motion.div>
        )}

        {badge && (
          <motion.p
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
            className="font-badge mb-3 text-[#4EA5FF]"
          >
            {badge}
          </motion.p>
        )}

        <h1 className="font-heading text-3xl sm:text-5xl lg:text-[56px] xl:text-[64px] font-extrabold text-white tracking-tight leading-[1.08] max-w-4xl drop-shadow-md">
          <SplitText
            text={title}
            mode="word"
            stagger={0.07}
            delay={0.18}
            highlightWords={['Vision', 'Flawless', 'Standards', 'Master', 'Retouching', 'Craft']}
            highlightClass="text-[#4EA5FF]"
          />
        </h1>

        {subtitle && (
          <motion.div
            initial={{ opacity: 0, x: 36 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.85, delay: 0.3, ease: EASE }}
          >
            <p className="mt-4 text-sm sm:text-base text-slate-200 font-normal leading-relaxed max-w-2xl drop-shadow-sm">
              {subtitle}
            </p>
          </motion.div>
        )}

        {(ctaText || onCtaClick) && (
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.42, ease: EASE }}
          >
            <div className="mt-7 flex items-center gap-4">
              <Magnet strength={0.3}>
                {ctaLink ? (
                  <Link
                    href={ctaLink}
                    className="group px-7 py-3 rounded-full bg-[#207BFF] hover:bg-[#4EA5FF] text-white font-bold text-xs tracking-wider transition-all duration-300 shadow-xl shadow-[#207BFF]/25 flex items-center gap-2 hover:scale-105 active:scale-95"
                  >
                    <span>{ctaText || 'Get Started'}</span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={onCtaClick}
                    className="group px-7 py-3 rounded-full bg-[#207BFF] hover:bg-[#4EA5FF] text-white font-bold text-xs tracking-wider transition-all duration-300 shadow-xl shadow-[#207BFF]/25 flex items-center gap-2 cursor-pointer hover:scale-105 active:scale-95"
                  >
                    <span>{ctaText || 'Get Started'}</span>
                  </button>
                )}
              </Magnet>
            </div>
          </motion.div>
        )}

        {/* Slider indicators — minimal pill dots */}
        {isSlider && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.52, ease: EASE }}
            className="mt-7 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 backdrop-blur-md"
            role="tablist"
            aria-label="Hero slides"
          >
            {frames.map((src, i) => (
              <button
                key={src}
                type="button"
                role="tab"
                aria-selected={i === active}
                aria-label={`Slide ${i + 1}`}
                onClick={() => setActive(i)}
                className={`h-2 rounded-full transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] cursor-pointer ${
                  i === active
                    ? 'w-7 bg-[#4EA5FF] shadow-[0_0_10px_rgba(78,165,255,0.8)]'
                    : 'w-2 bg-white/40 hover:bg-white/75'
                }`}
              />
            ))}
          </motion.div>
        )}
      </div>
      </ParallaxLayer>

      {/* Scroll cue — orbit marker on a vertical track */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 hidden sm:flex flex-col items-center gap-2 pointer-events-none">
        <span className="text-[10px] font-extrabold tracking-[0.3em] text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
          Scroll
        </span>
        <span className="relative block w-0.5 h-7 rounded-full bg-white/45 overflow-hidden">
          <span className="absolute left-1/2 -translate-x-1/2 top-0 h-2.5 w-2.5 rounded-full bg-[#4EA5FF] shadow-[0_0_8px_rgba(78,165,255,0.95)] animate-scroll-signal" />
        </span>
      </div>

      {/* Bottom transition gradient */}
      <div className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-white via-white/40 to-transparent pointer-events-none z-10" />
    </div>
  );
}
