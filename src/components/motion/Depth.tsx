'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

interface DepthProps {
  children: React.ReactNode;
  offset?: number; // pixels of travel across the scroll range
  className?: string;
  direction?: 'up' | 'down';
}

/**
 * Depth parallax: layers drift *and* breathe in scale as you scroll,
 * so foreground content feels like it has real z-distance.
 */
export function Depth({
  children,
  offset = 50,
  className = '',
  direction = 'up',
}: DepthProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(
    scrollYProgress,
    [0, 1],
    direction === 'up' ? [offset, -offset] : [-offset, offset]
  );
  const scale = useTransform(scrollYProgress, [0, 1], [1.1, 1]);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.div
        style={{ y, scale }}
        className="w-full h-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}
