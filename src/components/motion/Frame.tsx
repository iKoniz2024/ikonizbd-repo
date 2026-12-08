'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';

type FrameDirection = 'up' | 'down' | 'left' | 'right';

interface FrameProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  direction?: FrameDirection;
  delay?: number; // ms
  duration?: number; // ms
  priority?: boolean;
  sizes?: string;
  kenBurns?: boolean;
}

const ORIGIN: Record<FrameDirection, string> = {
  up: '50% 18%',
  down: '50% 82%',
  left: '18% 50%',
  right: '82% 50%',
};

/**
 * Image reveal via an iris opening from one edge, paired with a gentle
 * scale settle — a cinematic alternative to curtain wipes.
 */
export function Frame({
  src,
  alt,
  className = '',
  imgClassName = '',
  direction = 'up',
  delay = 0,
  duration = 1100,
  priority = false,
  sizes,
  kenBurns = false,
}: FrameProps) {
  const origin = ORIGIN[direction];

  return (
    <motion.div
      className={`overflow-hidden ${className}`}
      initial={{ clipPath: `circle(0% at ${origin})` }}
      whileInView={{ clipPath: `circle(85% at ${origin})` }}
      viewport={{ once: false, amount: 0.2 }}
      transition={{ duration: duration / 1000, delay: delay / 1000, ease: [0.32, 0.72, 0, 1] }}
    >
      <motion.div
        className="w-full h-full"
        initial={{ scale: kenBurns ? 1.08 : 1.12 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: false, amount: 0.2 }}
        transition={{ duration: duration / 1000, delay: delay / 1000, ease: [0.32, 0.72, 0, 1] }}
      >
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          loading="eager"
          sizes={sizes}
          unoptimized={src.startsWith('/api/media') || src.startsWith('data:')}
          className={`object-cover ${imgClassName}`}
        />
      </motion.div>
    </motion.div>
  );
}
