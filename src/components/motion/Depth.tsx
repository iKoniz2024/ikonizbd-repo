'use client';

import React, { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';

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
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 165,
    damping: 26,
    mass: 0.25,
  });

  const travel = prefersReducedMotion ? 0 : offset;

  const y = useTransform(
    smoothProgress,
    [0, 1],
    direction === 'up' ? [travel, -travel] : [-travel, travel]
  );
  const scale = useTransform(
    smoothProgress,
    [0, 1],
    prefersReducedMotion ? [1, 1] : [1.18, 1]
  );

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.div
        style={{ y, scale }}
        className="w-full h-full will-change-transform transform-gpu"
      >
        {children}
      </motion.div>
    </div>
  );
}
