'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

interface ScrollParallaxProps {
  children: React.ReactNode;
  offset?: number; // Distance in pixels to translate across scroll
  className?: string;
  direction?: 'up' | 'down';
}

export function ScrollParallax({
  children,
  offset = 50,
  className = '',
  direction = 'up',
}: ScrollParallaxProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const range = direction === 'up' ? [offset, -offset] : [-offset, offset];
  const y = useTransform(scrollYProgress, [0, 1], range);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.div style={{ y }} className="w-full h-full will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}
