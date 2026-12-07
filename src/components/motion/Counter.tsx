'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';

interface CounterProps {
  value: string; // e.g. "1,500+", "99.8%", "8+", "24/7/365"
  className?: string;
  duration?: number; // seconds
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Counts numeric portions of a string up on first view with a soft
 * cubic settle; non-numeric strings render as-is.
 */
export function Counter({ value, className = '', duration = 2 }: CounterProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });

  const cleaned = value.replace(/,/g, '');
  const match = cleaned.match(/^([^0-9.]*)([\d.]+)(.*)$/);

  const prefix = match ? match[1] : '';
  const target = match ? parseFloat(match[2]) : NaN;
  const suffix = match ? match[3] : '';
  const decimals = match && match[2].includes('.') ? match[2].split('.')[1].length : 0;
  const hasNumber = !Number.isNaN(target);

  const [display, setDisplay] = useState(hasNumber ? (0).toFixed(decimals) : value);

  useEffect(() => {
    if (!isInView || !hasNumber) return;

    let raf = 0;
    const start = performance.now();
    const total = duration * 1000;

    const tick = (now: number) => {
      const t = Math.min((now - start) / total, 1);
      const current = target * easeOutCubic(t);
      setDisplay(
        decimals > 0
          ? current.toFixed(decimals)
          : Math.round(current).toLocaleString('en-US')
      );
      if (t < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isInView, target, decimals, duration, hasNumber]);

  if (!hasNumber) {
    return (
      <span ref={ref} className={`tabular-nums ${className}`}>
        {value}
      </span>
    );
  }

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
}
