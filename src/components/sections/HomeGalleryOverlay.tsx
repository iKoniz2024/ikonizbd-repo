'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

interface TextSlide {
  id: string;
  title: string;
  description: string;
  exploreLabel: string;
  exploreHref: string;
}

const SLIDES: TextSlide[] = [
  {
    id: 'services-slide',
    title: 'Everything Your Business Needs to Grow',
    description:
      'We turn your ideas into reality with quality, creativity, and solutions built around your goals.',
    exploreLabel: 'Explore Services',
    exploreHref: '/services',
  },
  {
    id: 'portfolio-slide',
    title: 'Our Work Speaks for Itself',
    description:
      'Explore our completed projects and see the creativity, dedication, and quality behind every result.',
    exploreLabel: 'Explore Portfolio',
    exploreHref: '/portfolio',
  },
];

type EntranceDirection = 'right' | 'left' | 'top' | 'bottom';

// Alternating entrance cycle:
// 0: Services from right
// 1: Portfolio from left
// 2: Services from top
// 3: Portfolio from bottom
const DIRECTION_CYCLE: EntranceDirection[] = ['right', 'left', 'top', 'bottom'];

const PEACEFUL_EASE = [0.22, 1, 0.36, 1] as const;
const SLIDE_DURATION_MS = 9500;
const RING_RADIUS = 11;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function getDirectionVariants(direction: EntranceDirection) {
  switch (direction) {
    case 'right':
      return {
        initial: { opacity: 0, x: 32, y: 0 },
        animate: { opacity: 1, x: 0, y: 0 },
        exit: { opacity: 0, x: -16, y: 0 },
      };
    case 'left':
      return {
        initial: { opacity: 0, x: -32, y: 0 },
        animate: { opacity: 1, x: 0, y: 0 },
        exit: { opacity: 0, x: 16, y: 0 },
      };
    case 'top':
      return {
        initial: { opacity: 0, y: -26, x: 0 },
        animate: { opacity: 1, y: 0, x: 0 },
        exit: { opacity: 0, y: 14, x: 0 },
      };
    case 'bottom':
      return {
        initial: { opacity: 0, y: 26, x: 0 },
        animate: { opacity: 1, y: 0, x: 0 },
        exit: { opacity: 0, y: -14, x: 0 },
      };
  }
}

export function HomeGalleryOverlay() {
  const [step, setStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const isPausedRef = useRef(false);
  const elapsedRef = useRef(0);

  useEffect(() => {
    let frameId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const delta = now - lastTime;
      lastTime = now;

      if (!isPausedRef.current) {
        elapsedRef.current += delta;
        if (elapsedRef.current >= SLIDE_DURATION_MS) {
          elapsedRef.current = 0;
          setProgress(0);
          setStep((prev) => prev + 1);
        } else {
          setProgress(elapsedRef.current / SLIDE_DURATION_MS);
        }
      }

      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  const activeSlideIndex = step % SLIDES.length;
  const currentSlide = SLIDES[activeSlideIndex];
  const direction = DIRECTION_CYCLE[step % DIRECTION_CYCLE.length];
  const variants = getDirectionVariants(direction);

  const handleSelectSlide = (idx: number) => {
    elapsedRef.current = 0;
    setProgress(0);
    if (idx !== activeSlideIndex) {
      setStep((prev) => prev + 1);
    }
  };

  return (
    <div
      onMouseEnter={() => {
        isPausedRef.current = true;
      }}
      onMouseLeave={() => {
        isPausedRef.current = false;
      }}
      className="relative z-10 flex h-full w-full flex-col items-center justify-center px-4 pt-14 pb-16 text-center sm:px-6"
    >
      <div className="w-full max-w-3xl">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${currentSlide.id}-${step}`}
            initial={variants.initial}
            animate={variants.animate}
            exit={variants.exit}
            transition={{ duration: 1.8, ease: PEACEFUL_EASE }}
            className="flex flex-col items-center space-y-3 sm:space-y-4"
          >
            <h1 className="font-heading text-3xl font-extrabold tracking-tight text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.7)] sm:text-5xl lg:text-[56px] xl:text-[64px] lg:leading-[1.08]">
              {currentSlide.title}
            </h1>

            <p className="max-w-xl text-sm font-medium leading-relaxed text-white/90 drop-shadow-[0_2px_12px_rgba(0,0,0,0.75)] sm:text-base lg:text-lg">
              {currentSlide.description}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/contact-us"
                className="inline-flex items-center gap-2 rounded-full bg-[#207BFF] px-5 py-2.5 text-xs font-bold text-white shadow-lg transition-all duration-300 hover:scale-[1.03] hover:bg-[#4EA5FF] active:scale-[0.98] sm:px-6 sm:py-3 sm:text-sm"
              >
                <span>Get in Touch</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={currentSlide.exploreHref}
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/35 px-5 py-2.5 text-xs font-semibold text-white backdrop-blur-xs transition-all duration-300 hover:scale-[1.03] hover:bg-white/15 active:scale-[0.98] sm:px-6 sm:py-3 sm:text-sm"
              >
                <span>{currentSlide.exploreLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Circular Timer Dots */}
      <div
        className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-4 sm:bottom-6"
        aria-label="Slide progress"
      >
        {SLIDES.map((slide, idx) => {
          const isActive = idx === activeSlideIndex;
          return (
            <button
              key={slide.id}
              type="button"
              aria-label={`Show ${slide.exploreLabel} slide`}
              onClick={() => handleSelectSlide(idx)}
              className="relative flex h-7 w-7 items-center justify-center focus:outline-none"
            >
              {isActive && (
                <svg
                  viewBox="0 0 28 28"
                  className="absolute inset-0 h-7 w-7 -rotate-90"
                  aria-hidden="true"
                >
                  <circle
                    cx="14"
                    cy="14"
                    r={RING_RADIUS}
                    fill="none"
                    stroke="rgba(255, 255, 255, 0.28)"
                    strokeWidth="2"
                  />
                  <circle
                    cx="14"
                    cy="14"
                    r={RING_RADIUS}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeDasharray={RING_CIRCUMFERENCE}
                    strokeDashoffset={RING_CIRCUMFERENCE * (1 - progress)}
                  />
                </svg>
              )}
              <span
                className={`rounded-full transition-all duration-300 ${
                  isActive
                    ? 'h-2.5 w-2.5 bg-white shadow-sm'
                    : 'h-2 w-2 bg-white/40 hover:bg-white/75'
                }`}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
