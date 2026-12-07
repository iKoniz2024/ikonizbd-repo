'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface IconPopProps {
  children: React.ReactNode;
  className?: string;
  scale?: number;
  rotate?: number;
}

/**
 * Micro-interaction wrapper for icons: a quick lift-and-tilt on hover
 * with a press-down tap — lighter and snappier than the old spin-pop.
 */
export function IconPop({
  children,
  className = '',
  scale = 1.12,
  rotate = -7,
}: IconPopProps) {
  return (
    <motion.span
      whileHover={{ y: -3, scale, rotate }}
      whileTap={{ scale: 0.92, y: 0 }}
      transition={{ type: 'spring', stiffness: 380, damping: 18, mass: 0.6 }}
      className={`inline-flex items-center justify-center will-change-transform ${className}`}
    >
      {children}
    </motion.span>
  );
}
