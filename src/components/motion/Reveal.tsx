'use client';

import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

export type RevealDirection =
  | 'up'
  | 'down'
  | 'left'
  | 'right'
  | 'zoom'
  | 'zoom-in'
  | 'fade'
  | 'popup'
  | 'top-left'
  | 'top-right'
  | 'flip-down'
  | 'flip-3d';

interface RevealProps {
  children: React.ReactNode;
  direction?: RevealDirection;
  delay?: number; // milliseconds
  duration?: number; // milliseconds
  distance?: number; // pixels
  className?: string;
  once?: boolean; // default true: stay visible after first reveal
}

const EASE = [0.32, 0.72, 0, 1] as const;

/**
 * Scroll entrance built from a clip-path curtain + depth blur.
 * The content is masked open while it settles into place — a different
 * visual language from plain translate/fade reveals.
 */
function buildStates(direction: RevealDirection, distance: number) {
  switch (direction) {
    case 'down':
      return {
        initial: {
          opacity: 0,
          y: -distance,
          clipPath: 'inset(100% 0% 0% 0%)',
          filter: 'blur(6px)',
        },
        visible: {
          opacity: 1,
          y: 0,
          clipPath: 'inset(0% 0% 0% 0%)',
          filter: 'blur(0px)',
        },
      };
    case 'left':
      return {
        initial: {
          opacity: 0,
          x: -distance,
          clipPath: 'inset(0% 100% 0% 0%)',
          filter: 'blur(6px)',
        },
        visible: {
          opacity: 1,
          x: 0,
          clipPath: 'inset(0% 0% 0% 0%)',
          filter: 'blur(0px)',
        },
      };
    case 'right':
      return {
        initial: {
          opacity: 0,
          x: distance,
          clipPath: 'inset(0% 0% 0% 100%)',
          filter: 'blur(6px)',
        },
        visible: {
          opacity: 1,
          x: 0,
          clipPath: 'inset(0% 0% 0% 0%)',
          filter: 'blur(0px)',
        },
      };
    case 'zoom':
      return {
        initial: { opacity: 0, scale: 0.9, y: distance * 0.3, filter: 'blur(8px)' },
        visible: { opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' },
      };
    case 'zoom-in':
      return {
        initial: { opacity: 0, scale: 1.1, filter: 'blur(8px)' },
        visible: { opacity: 1, scale: 1, filter: 'blur(0px)' },
      };
    case 'fade':
      return {
        initial: { opacity: 0, y: distance * 0.3, filter: 'blur(4px)' },
        visible: { opacity: 1, y: 0, filter: 'blur(0px)' },
      };
    case 'popup':
      return {
        initial: { opacity: 0, scale: 0.72, rotate: -5, y: 22 },
        visible: { opacity: 1, scale: 1, rotate: 0, y: 0 },
      };
    case 'flip-down':
      return {
        initial: { opacity: 0, rotateX: 58, y: -distance * 0.4, transformPerspective: 900 },
        visible: { opacity: 1, rotateX: 0, y: 0, transformPerspective: 900 },
      };
    case 'flip-3d':
      return {
        initial: { opacity: 0, rotateY: 72, x: distance * 0.4, transformPerspective: 1100 },
        visible: { opacity: 1, rotateY: 0, x: 0, transformPerspective: 1100 },
      };
    case 'top-left':
      return {
        initial: { opacity: 0, x: -distance, y: -distance * 0.45, clipPath: 'inset(100% 100% 0% 0%)' },
        visible: { opacity: 1, x: 0, y: 0, clipPath: 'inset(0% 0% 0% 0%)' },
      };
    case 'top-right':
      return {
        initial: { opacity: 0, x: distance, y: -distance * 0.45, clipPath: 'inset(100% 0% 0% 100%)' },
        visible: { opacity: 1, x: 0, y: 0, clipPath: 'inset(0% 0% 0% 0%)' },
      };
    case 'up':
    default:
      return {
        initial: {
          opacity: 0,
          y: distance,
          clipPath: 'inset(0% 0% 100% 0%)',
          filter: 'blur(6px)',
        },
        visible: {
          opacity: 1,
          y: 0,
          clipPath: 'inset(0% 0% 0% 0%)',
          filter: 'blur(0px)',
        },
      };
  }
}

export function Reveal({
  children,
  direction = 'up',
  delay = 0,
  duration = 800,
  distance = 70,
  className = '',
  once = true,
}: RevealProps) {
  const { initial, visible } = buildStates(direction, distance);
  /**
   * Observe a plain wrapper instead of the animated node.
   * The animated node's `initial` clip-path collapses its visible area to
   * zero, which makes IntersectionObserver report ratio 0 / not intersecting —
   * so `whileInView` never fires and the element stays hidden forever.
   */
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapperRef, { once, amount: 0.15 });

  return (
    <div ref={wrapperRef} className={className}>
      <motion.div
        initial={initial}
        animate={inView ? visible : initial}
        transition={{
          duration: duration / 1000,
          delay: delay / 1000,
          ease: EASE,
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}
