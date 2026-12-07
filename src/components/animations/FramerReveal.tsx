'use client';

import React from 'react';
import { motion, Variants } from 'framer-motion';

export type FramerRevealDirection = 'up' | 'down' | 'left' | 'right' | 'zoom' | 'fade';

interface FramerRevealProps {
  children: React.ReactNode;
  direction?: FramerRevealDirection;
  delay?: number;
  duration?: number;
  distance?: number;
  className?: string;
}

export function FramerReveal({
  children,
  direction = 'up',
  delay = 0,
  duration = 0.6,
  distance = 28,
  className = '',
}: FramerRevealProps) {
  const getInitialPosition = () => {
    switch (direction) {
      case 'up':
        return { opacity: 0, y: distance };
      case 'down':
        return { opacity: 0, y: -distance };
      case 'left':
        return { opacity: 0, x: -distance };
      case 'right':
        return { opacity: 0, x: distance };
      case 'zoom':
        return { opacity: 0, scale: 0.85 };
      case 'fade':
      default:
        return { opacity: 0 };
    }
  };

  const variants: Variants = {
    hidden: getInitialPosition(),
    visible: {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      transition: {
        duration,
        delay,
        ease: [0.16, 1, 0.3, 1],
      },
    },
  };

  return (
    <motion.div
      variants={variants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: false, amount: 0.12 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
