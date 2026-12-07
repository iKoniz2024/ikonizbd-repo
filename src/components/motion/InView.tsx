'use client';

import React from 'react';
import { motion } from 'framer-motion';

type InViewDirection = 'up' | 'down' | 'left' | 'right' | 'zoom' | 'fade';

interface InViewProps {
  children: React.ReactNode;
  direction?: InViewDirection;
  delay?: number; // seconds
  duration?: number; // seconds
  distance?: number; // pixels
  className?: string;
}

const EASE = [0.32, 0.72, 0, 1] as const;

function states(direction: InViewDirection, distance: number) {
  switch (direction) {
    case 'down':
      return { initial: { opacity: 0, y: -distance, filter: 'blur(6px)' }, visible: { opacity: 1, y: 0, filter: 'blur(0px)' } };
    case 'left':
      return { initial: { opacity: 0, x: -distance, filter: 'blur(6px)' }, visible: { opacity: 1, x: 0, filter: 'blur(0px)' } };
    case 'right':
      return { initial: { opacity: 0, x: distance, filter: 'blur(6px)' }, visible: { opacity: 1, x: 0, filter: 'blur(0px)' } };
    case 'zoom':
      return { initial: { opacity: 0, scale: 0.93, filter: 'blur(7px)' }, visible: { opacity: 1, scale: 1, filter: 'blur(0px)' } };
    case 'fade':
      return { initial: { opacity: 0, filter: 'blur(5px)' }, visible: { opacity: 1, filter: 'blur(0px)' } };
    case 'up':
    default:
      return { initial: { opacity: 0, y: distance, filter: 'blur(6px)' }, visible: { opacity: 1, y: 0, filter: 'blur(0px)' } };
  }
}

/**
 * Viewport entrance with a blur-settle finish — smoother and lighter
 * than the old translate-only reveals.
 */
export function InView({
  children,
  direction = 'up',
  delay = 0,
  duration = 0.6,
  distance = 28,
  className = '',
}: InViewProps) {
  const { initial, visible } = states(direction, distance);

  return (
    <motion.div
      className={className}
      initial={initial}
      whileInView={visible}
      viewport={{ once: false, amount: 0.15 }}
      transition={{ duration, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}
