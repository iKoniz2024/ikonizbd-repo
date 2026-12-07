'use client';

import React, { useEffect, useRef, useState, useMemo } from 'react';
import { useInView, animate } from 'framer-motion';

interface DynamicCounterProps {
  value: string; // e.g. "1,500+", "99.8%", "8+", "24/7/365", "6-24h"
  className?: string;
  duration?: number;
}

export function DynamicCounter({
  value,
  className = '',
  duration = 2,
}: DynamicCounterProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });

  const cleanValue = useMemo(() => value.replace(/,/g, ''), [value]);
  const parsedMatch = useMemo(
    () => cleanValue.match(/^([^0-9.]*)([\d.]+)(.*)$/),
    [cleanValue]
  );

  const [displayValue, setDisplayValue] = useState(() =>
    parsedMatch ? '0' : value
  );

  useEffect(() => {
    if (!isInView || !parsedMatch) return;

    const prefix = parsedMatch[1] || '';
    const targetNum = parseFloat(parsedMatch[2]);
    const suffix = parsedMatch[3] || '';
    const hasDecimals = parsedMatch[2].includes('.');
    const decimalPlaces = hasDecimals ? parsedMatch[2].split('.')[1].length : 0;
    const hadComma = value.includes(',');

    const controls = animate(0, targetNum, {
      duration,
      ease: [0.16, 1, 0.3, 1], // easeOutExpo
      onUpdate(latest) {
        let formattedNum = hasDecimals
          ? latest.toFixed(decimalPlaces)
          : Math.floor(latest).toString();

        if (hadComma && !hasDecimals) {
          formattedNum = Math.floor(latest).toLocaleString();
        }

        setDisplayValue(`${prefix}${formattedNum}${suffix}`);
      },
      onComplete() {
        setDisplayValue(value);
      },
    });

    return () => controls.stop();
  }, [isInView, parsedMatch, value, duration]);

  return (
    <span ref={ref} className={`inline-block tabular-nums ${className}`}>
      {displayValue}
    </span>
  );
}
