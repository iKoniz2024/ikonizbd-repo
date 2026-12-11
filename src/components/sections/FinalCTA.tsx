'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import type { HomepageSettings } from '@/lib/homepage';
import { Magnet } from '@/components/motion/Magnet';
import { ServiceQuoteButton } from './ServiceQuoteButton';

export function FinalCTA({
  cta,
  bgImage,
}: {
  cta: HomepageSettings['finalCta'];
  bgImage?: string;
}) {
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 95,
    damping: 26,
    mass: 0.45,
  });

  // Image height is 145% of the sticky container, anchored at top: 0.
  // At progress = 0: y = 0% (top aligns with content).
  // At progress = 1: y = -31.03% (-0.45 / 1.45), moving the lower part upward until its bottom aligns with content.
  const bgY = useTransform(smoothProgress, [0, 1], ['0%', '-31.03%']);
  const bgScale = useTransform(smoothProgress, [0, 1], [1.22, 0.85]);
  const bgOpacity = useTransform(smoothProgress, [0, 0.75, 1], [0.5, 0.5, 0.2]);
  const contentY = useTransform(smoothProgress, [0, 1], [130, -160]);
  const contentZ = useTransform(smoothProgress, [0, 0.65, 1], [0, 0, -280]);
  const contentScale = useTransform(smoothProgress, [0, 0.65, 1], [1, 1, 0.76]);
  const contentOpacity = useTransform(smoothProgress, [0, 0.7, 1], [1, 1, 0.18]);

  return (
    <section
      ref={sectionRef}
      aria-label="Why choose us call to action"
      className="relative h-[180vh] sm:h-[200vh] bg-slate-950"
    >
      {/* Sticky Content Stage: stays fixed below the Navbar while background glides upward */}
      <div
        style={{ perspective: 1100, transformStyle: 'preserve-3d' }}
        className="sticky top-[74px] flex h-[calc(100vh-74px)] min-h-[460px] w-full items-center justify-center overflow-hidden bg-slate-950 text-white"
      >
        {/* Parallax Background Moving Upward Smoothly Behind Fixed Content */}
        {bgImage && (
          <motion.div
            aria-hidden="true"
            style={{ y: bgY, scale: bgScale, opacity: bgOpacity }}
            className="pointer-events-none absolute top-0 left-0 right-0 h-[145%] will-change-transform transform-gpu"
          >
            <Image
              src={bgImage}
              alt=""
              fill
              loading="eager"
              sizes="100vw"
              unoptimized={bgImage.startsWith('/api/media')}
              className="object-cover opacity-50"
            />
          </motion.div>
        )}

        {/* Contrast Scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-950/65 via-slate-950/55 to-slate-950/80"
        />

        {/* Fixed Foreground CTA Content */}
        <motion.div
          style={{ y: contentY, z: contentZ, scale: contentScale, opacity: contentOpacity }}
          className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-10 will-change-transform transform-gpu"
        >
          <motion.h2
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[54px] lg:leading-[1.1]"
          >
            {cta.title}
          </motion.h2>

          {cta.description && (
            <motion.p
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.25 }}
              transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-slate-200/90 sm:text-base lg:text-lg"
            >
              {cta.description}
            </motion.p>
          )}

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.6, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex flex-wrap items-center justify-center gap-3.5"
          >
            {cta.primaryBtnText && (
              <Magnet strength={0.28}>
                <ServiceQuoteButton
                  label={cta.primaryBtnText}
                  className="rounded-full bg-[#207BFF] px-7 py-3.5 text-xs font-bold text-white shadow-[0_12px_28px_rgba(32,123,255,0.35)] transition-all duration-300 hover:scale-[1.03] hover:bg-[#4EA5FF] active:scale-[0.98] sm:text-sm cursor-pointer"
                />
              </Magnet>
            )}
            {cta.email && (
              <Magnet strength={0.28}>
                <a
                  href={`mailto:${cta.email}`}
                  className="inline-block rounded-full border border-white/25 bg-white/10 px-7 py-3.5 text-xs font-bold text-white transition-all duration-300 hover:scale-[1.03] hover:bg-white/20 sm:text-sm"
                >
                  {cta.secondaryBtnText || cta.email}
                </a>
              </Magnet>
            )}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
