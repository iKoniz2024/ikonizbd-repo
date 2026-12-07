'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface SplitTextProps {
  text: string;
  className?: string;
  mode?: 'word' | 'char';
  delay?: number;
  stagger?: number;
  highlightWords?: string[];
  highlightClass?: string;
}

const EASE = [0.32, 0.72, 0, 1] as const;

/**
 * Editorial text reveal: every unit sits behind an overflow mask and rises
 * into view with a slight blur settle — a masked slide instead of a spring pop.
 */
export function SplitText({
  text,
  className = '',
  mode = 'word',
  delay = 0,
  stagger = 0.05,
  highlightWords = [],
  highlightClass = 'text-teal-400',
}: SplitTextProps) {
  const units = mode === 'char' ? Array.from(text) : text.split(' ');

  const isHighlighted = (unit: string) =>
    highlightWords.some((w) => unit.replace(/[^\w%/-]/g, '').toLowerCase() === w.toLowerCase());

  return (
    <motion.span
      className={`inline-block ${className}`}
      initial="hidden"
      whileInView="show"
      viewport={{ once: false, amount: 0.25 }}
      variants={{
        hidden: {},
        show: {
          transition: { delayChildren: delay, staggerChildren: stagger },
        },
      }}
      aria-label={text}
    >
      {units.map((unit, i) => (
        <span
          key={`${unit}-${i}`}
          className="inline-block overflow-hidden align-bottom pb-[0.12em] -mb-[0.12em]"
          aria-hidden="true"
        >
          <motion.span
            className={`inline-block will-change-transform ${
              highlightWords.length && isHighlighted(unit) ? highlightClass : ''
            }`}
            variants={{
              hidden: { y: '112%', opacity: 0, filter: 'blur(5px)' },
              show: {
                y: '0%',
                opacity: 1,
                filter: 'blur(0px)',
                transition: { duration: 0.85, ease: EASE },
              },
            }}
          >
            {unit}
            {mode === 'word' && i < units.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}
