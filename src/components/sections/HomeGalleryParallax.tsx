'use client';

import React, { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';

export function HomeGalleryParallax({
  background,
  overlay,
}: {
  background: React.ReactNode;
  overlay: React.ReactNode;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 28,
    mass: 0.18,
  });

  const bgY = useTransform(smoothProgress, [0, 1], prefersReducedMotion ? [0, 0] : [0, 240]);
  const bgZ = useTransform(smoothProgress, [0, 1], prefersReducedMotion ? [0, 0] : [0, -420]);
  const bgScale = useTransform(smoothProgress, [0, 1], prefersReducedMotion ? [1, 1] : [1, 0.78]);
  const bgOpacity = useTransform(smoothProgress, [0, 0.9], prefersReducedMotion ? [1, 1] : [1, 0.2]);

  const overlayY = useTransform(smoothProgress, [0, 1], prefersReducedMotion ? [0, 0] : [0, -240]);
  const overlayZ = useTransform(smoothProgress, [0, 1], prefersReducedMotion ? [0, 0] : [0, -300]);
  const overlayScale = useTransform(smoothProgress, [0, 1], prefersReducedMotion ? [1, 1] : [1, 0.72]);
  const overlayRotateX = useTransform(smoothProgress, [0, 1], prefersReducedMotion ? [0, 0] : [0, 12]);
  const overlayOpacity = useTransform(smoothProgress, [0, 0.85], prefersReducedMotion ? [1, 1] : [1, 0.08]);

  return (
    <section
      ref={sectionRef}
      aria-label="Animated studio image gallery"
      className="relative w-full overflow-hidden bg-neutral-950 border-y border-neutral-200/70 dark:border-neutral-800/70"
    >
      <div
        style={{ perspective: 1100, transformStyle: 'preserve-3d' }}
        className="relative flex h-[520px] sm:h-[600px] lg:h-[min(88vh,760px)] lg:min-h-[520px] w-full items-center justify-center overflow-hidden"
      >
        {/* Background 5-Column Masonry Tracks receding into Z-depth */}
        <motion.div
          style={{ y: bgY, z: bgZ, scale: bgScale, opacity: bgOpacity }}
          className="absolute inset-0 will-change-transform transform-gpu"
        >
          {background}
        </motion.div>

        {/* Neutral Contrast Scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-black/35"
        />

        {/* Foreground Overlay Text gliding upward & receding into distance */}
        <motion.div
          style={{ y: overlayY, z: overlayZ, scale: overlayScale, rotateX: overlayRotateX, opacity: overlayOpacity }}
          className="relative z-10 h-full w-full will-change-transform transform-gpu"
        >
          {overlay}
        </motion.div>
      </div>
    </section>
  );
}
