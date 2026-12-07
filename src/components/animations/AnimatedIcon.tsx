'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface AnimatedIconProps {
  children: React.ReactNode;
  className?: string;
  scale?: number;
  rotate?: number;
}

export function AnimatedIcon({
  children,
  className = '',
  scale = 1.25,
  rotate = 12,
}: AnimatedIconProps) {
  return (
    <motion.span
      whileHover={{ scale, rotate }}
      whileTap={{ scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 350, damping: 15 }}
      className={`inline-flex items-center justify-center will-change-transform ${className}`}
    >
      {children}
    </motion.span>
  );
}
